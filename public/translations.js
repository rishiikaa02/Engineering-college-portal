// translations.js
const LANGUAGE_KEY = "portalLanguage";

const translations = {
  en: {
    // Nav
    home: "Home",
    kcet: "KCET",
    comedk: "COMEDK",
    private: "Private Exams",
    login: "Login/Signup",

    // Home
    home_title: "Welcome to Pragati Engineering Colleges Portal",
    home_subtitle: "Your gateway to academic excellence and innovation.",
    home_hint: "Use the menu above to explore KCET, COMEDK and more.",

    // KCET
    kcet_title: "Find KCET Colleges by Rank",
    rank_label: "Enter Rank:",
    round_label: "Select Counseling Round:",
    kcet_round1: "KCET Round 1",
    kcet_round2: "KCET Round 2",
    get_colleges: "Get Colleges",

    // COMEDK
    comedk_title: "Find COMEDK Colleges by Rank",
    comedk_round1: "COMEDK Round 1",

    // Login / Signup
    login_heading: "Engineering College Portal Login",
    signup_heading: "Create Your Account"
  },

  kn: {
    home: "ಮುಖಪುಟ",
    kcet: "ಕೆಸಿಇಟಿ",
    comedk: "ಕಾಮೆಡಿಕೆ",
    private: "ಖಾಸಗಿ ಪರೀಕ್ಷೆಗಳು",
    login: "ಲಾಗಿನ್ / ಸೈನ್ ಅಪ್",

    home_title: "ಪ್ರಗತಿ ಇಂಜಿನಿಯರಿಂಗ್ ಕಾಲೇಜು ಪೋರ್ಟಲ್‌ಗೆ ಸ್ವಾಗತ",
    home_subtitle: "ನಿಮ್ಮ ಶೈಕ್ಷಣಿಕ ಮೆರುಗು ಮತ್ತು ಹೊಸತನದ ದಾರಿ.",
    home_hint: "ಮೇಲಿನ ಮೆನು ಬಳಸಿ KCET, COMEDK ಮತ್ತು ಇನ್ನಿತರ ಆಯ್ಕೆಗಳನ್ನು ಅನ್ವೇಷಿಸಿ.",

    kcet_title: "KCET ರ್ಯಾಂಕ್ ಆಧರಿಸಿ ಕಾಲೇಜುಗಳನ್ನು ಹುಡುಕಿ",
    rank_label: "ರ್ಯಾಂಕ್ ನಮೂದಿಸಿ:",
    round_label: "ಕೌನ್ಸೆಲಿಂಗ್ ರೌಂಡ್ ಆಯ್ಕೆಮಾಡಿ:",
    kcet_round1: "KCET Round 1",
    kcet_round2: "KCET Round 2",
    get_colleges: "ಕಾಲೇಜುಗಳನ್ನು ಪಡೆಯಿರಿ",

    comedk_title: "COMEDK ರ್ಯಾಂಕ್ ಆಧರಿಸಿ ಕಾಲೇಜುಗಳನ್ನು ಹುಡುಕಿ",
    comedk_round1: "COMEDK Round 1",

    login_heading: "ಇಂಜಿನಿಯರಿಂಗ್ ಕಾಲೇಜು ಪೋರ್ಟಲ್ ಲಾಗಿನ್",
    signup_heading: "ನಿಮ್ಮ ಖಾತೆಯನ್ನು ರಚಿಸಿ"
  },

  hi: {
    home: "होम",
    kcet: "केसीईटी",
    comedk: "कोमेडके",
    private: "प्राइवेट परीक्षाएँ",
    login: "लॉगिन / साइनअप",

    home_title: "प्रगति इंजीनियरिंग कॉलेज पोर्टल में आपका स्वागत है",
    home_subtitle: "आपकी शैक्षणिक उत्कृष्टता और नवाचार का द्वार।",
    home_hint: "ऊपर दिए गए मेनू से KCET, COMEDK और अन्य विकल्प देखें।",

    kcet_title: "KCET रैंक के अनुसार कॉलेज खोजें",
    rank_label: "रैंक दर्ज करें:",
    round_label: "काउंसलिंग राउंड चुनें:",
    kcet_round1: "KCET Round 1",
    kcet_round2: "KCET Round 2",
    get_colleges: "कॉलेज प्राप्त करें",

    comedk_title: "COMEDK रैंक के अनुसार कॉलेज खोजें",
    comedk_round1: "COMEDK Round 1",

    login_heading: "इंजीनियरिंग कॉलेज पोर्टल लॉगिन",
    signup_heading: "अपना खाता बनाएं"
  }
};

function applyTranslations(lang) {
  const dict = translations[lang] || translations.en;

  document.querySelectorAll("[data-t]").forEach(el => {
    const key = el.dataset.t;
    if (dict[key]) {
      el.textContent = dict[key];
    }
  });
}

function initLanguage() {
  const select = document.getElementById("languageSelect");
  if (!select) return;

  let savedLang = localStorage.getItem(LANGUAGE_KEY) || "en";

  const hasOption = Array.from(select.options).some(
    opt => opt.value === savedLang
  );
  if (!hasOption) savedLang = "en";

  select.value = savedLang;
  applyTranslations(savedLang);

  select.addEventListener("change", () => {
    const lang = select.value;
    localStorage.setItem(LANGUAGE_KEY, lang);
    applyTranslations(lang);
  });
}

document.addEventListener("DOMContentLoaded", initLanguage);
