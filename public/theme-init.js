  (function () {
    const key = "galaxy-x-theme";
    const btn = document.getElementById("homeThemeToggle");
    function setTheme(t) {
      document.documentElement.setAttribute("data-theme", t);
      localStorage.setItem(key, t);
      if (btn) btn.textContent = t === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode";
      if (t === "light") {
        document.body.style.background = "#eef4fb";
        document.body.style.color = "#0f172a";
      } else {
        document.body.style.background = "";
        document.body.style.color = "";
      }
    }
    setTheme(localStorage.getItem(key) || "dark");
    if (btn) {
      btn.addEventListener("click", () => {
        const cur = document.documentElement.getAttribute("data-theme") || "dark";
        setTheme(cur === "dark" ? "light" : "dark");
      });
    }
  })();
