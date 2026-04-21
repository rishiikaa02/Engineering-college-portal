const express = require("express");
const path = require("path");
const bodyParser = require("body-parser");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");

const app = express();
const PORT = 5000;

// ==========================================
// 1. DATABASE CONNECTIONS
// ==========================================
const dbPath = (filename) => path.join(__dirname, "database", filename);

const dbUsers  = new sqlite3.Database(dbPath("colleges.db"));
const dbKcet1  = new sqlite3.Database(dbPath("kcet1.db"));
const dbKcet2  = new sqlite3.Database(dbPath("kcet2.db"));
const dbComedk = new sqlite3.Database(dbPath("comedk1.db"));

console.log("✅ All databases connected.");

// ==========================================
// 2. MASTER CONFIGURATION
// ==========================================
// Maps Exam/Round to specific DB, Table, and Column Names.

const DB_ROUTING = {
    KCET: {
        I: {
            db: dbKcet1,
            table: "1 (1)", 
            nameCol: "college name",
            branchCol: "branch",
            catCols: { 
                "GM": "1g", "1G": "1g", "2A": "2a", "SCR": "scr",
                "2B": "2a", "3A": "2a", "3B": "2a", "SC": "1g", "ST": "1g"
            }
        },
        II: {
            db: dbKcet2,
            table: "11 (1)", 
            nameCol: "College Name",
            branchCol: "Branch", // Note the Capital 'B'
            catCols: {
                "GM": "1G Cutoff", "1G": "1G Cutoff", "2A": "2A Cutoff", "SCR": "SCR Cutoff",
                "2B": "2A Cutoff", "3A": "2A Cutoff", "3B": "2A Cutoff", "SC": "1G Cutoff", "ST": "1G Cutoff"
            }
        }
    },
    COMEDK: {
        I: {
            db: dbComedk,
            table: "Copy of round_1_final(1)",
            nameCol: "college name",
            branchCol: "branch",
            catCols: { "GM": "GM", "1G": "GM", "2A": "GM", "SCR": "KKR" }
        },
        II: {
            db: dbComedk,
            table: "round 2 final",
            nameCol: "College Name",
            branchCol: "Course Code & Course Name", // Specific to Round 2 table
            // Round 2 table only has "KKR" column in the provided schema. 
            // Mapping GM to KKR to ensure the query runs (Results will be KKR cutoffs).
            catCols: { "GM": "KKR", "1G": "KKR", "2A": "KKR", "SCR": "KKR" }
        }
    }
};

// Branch Keyword Matching (Smart Search)
const BRANCH_KEYWORDS = {
    "Computer Science": ["%COMPUT%", "%CS%", "%CSE%"],
    "ARTIFICIAL INTELLIGENCE AND DATA SCIENCE": ["%DATA SCIENCE%", "%AI%AND%DS%", "%AI&DS%"],
    "ARTIFICIAL INTELLIGENCE AND MACHINE LEARNING": ["%MACHINE LEARNING%", "%AIML%", "%AI%ML%"],
    "INFORMATION SCIENCE AND ENGINEERING": ["%INFORMATION%", "%ISE%", "%IS EN%"],
    "ELECTRONICS AND COMMUNICATION ENGG": ["%ELECTRONICS%", "%EC%", "%E&C%"],
    "ELECTRICAL & ELECTRONICS ENGINEERING": ["%ELECTRICAL%", "%EEE%"],
    "MECHANICAL ENGINEERING": ["%MECH%", "%M.E.%"],
    "CIVIL ENGINEERING": ["%CIVIL%", "%CV%"],
    "AERO SPACE ENGINEERING": ["%AERO SPACE%", "%AEROSPACE%"],
    "AERONAUTICAL ENGINEERING": ["%AERONAUTICAL%"]
};

// ==========================================
// 3. MIDDLEWARE
// ==========================================
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, "public")));

// ==========================================
// 4. ROUTES
// ==========================================

app.get("/", (req, res) => res.sendFile(path.join(__dirname, "public", "auth.html")));

app.post("/signup", (req, res) => {
    const { email, password, role, exam, rank } = req.body;
    dbUsers.run(`INSERT INTO users (email, password, role, exam, rank) VALUES (?,?,?,?,?)`, 
        [email, password, role, exam, rank], 
        (err) => {
            if(err) return res.status(400).json({error: "Email exists or DB error"});
            res.json({message: "Signup Success"});
        }
    );
});

app.post("/login", (req, res) => {
    const { email, password } = req.body;
    dbUsers.get(`SELECT * FROM users WHERE email = ? AND password = ?`, [email, password], (err, row) => {
        if(!row) return res.status(401).json({error: "Invalid Credentials"});
        let redirect = "/rank.html";
        if(row.exam && row.exam.toUpperCase() === 'COMEDK') redirect = "/rank1.html";
        res.json({message: "Success", redirect});
    });
});

// --- SEARCH ROUTE ---
app.post("/getColleges", (req, res) => {
    const { rank, round, exam, branch, category } = req.body;

    if (!rank || !round || !exam) {
        return res.status(400).json({ error: "Missing required fields" });
    }

    const examKey = exam.toUpperCase();
    const config = DB_ROUTING[examKey] && DB_ROUTING[examKey][round];

    if (!config) {
        return res.status(400).json({ error: `No configuration for ${examKey} Round ${round}` });
    }

    const { db, table, nameCol, branchCol, catCols } = config;
    const cutoffCol = catCols[category] || catCols["GM"];

    if (!cutoffCol) {
        return res.status(500).json({ error: "Column mapping failed." });
    }

    // DEBUG LOG
    console.log(`🔎 Searching ${examKey} (${round}) in Table: "${table}"`);
    console.log(`   Col: "${cutoffCol}", Branch Col: "${branchCol}"`);

    // 1. Build Query (Auto-quoted identifiers)
    let query = `
        SELECT "${nameCol}" as col_name, "${branchCol}" as col_branch, "${cutoffCol}" as cutoff
        FROM "${table}"
        WHERE ? <= CAST(REPLACE("${cutoffCol}", ',', '') AS INTEGER)
    `;
    
    let params = [parseInt(rank)];

    // 2. Branch Filtering
    if (branch && branch !== "ALL") {
        const keywords = BRANCH_KEYWORDS[branch] || [`%${branch}%`];
        const likeClauses = keywords.map(() => `UPPER("${branchCol}") LIKE ?`).join(" OR ");
        
        query += ` AND (${likeClauses})`;
        keywords.forEach(k => params.push(k));
    }

    // 3. Sort
    query += ` ORDER BY CAST(REPLACE("${cutoffCol}", ',', '') AS INTEGER) ASC`;

    // 4. Execute
    db.all(query, params, (err, rows) => {
        if (err) {
            console.error("SQL Error:", err.message);
            return res.status(500).json({ error: err.message });
        }

        console.log(`✅ Found ${rows.length} results.`);

        // 5. Remap for Frontend
        const results = rows.map(r => {
            let n = {};
            n["college name"] = r.col_name;
            n["branch"] = r.col_branch;
            n[category] = r.cutoff; // Requested Category
            n["GM"] = r.cutoff;     // Fallback GM
            n["gm"] = r.cutoff;     // Fallback lowercase gm
            return n;
        });

        res.json({ colleges: results, exam: examKey });
    });
});

app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));