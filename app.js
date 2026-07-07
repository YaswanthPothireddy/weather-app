/* ==========================================================================
   AeroWeather Application Logic Engine
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  
  // --- State Configuration ---
  let state = {
    currentCity: "tokyo",
    unit: "c", // 'c' or 'f'
    timeFormat: "12", // '12' or '24'
    theme: "dark", // 'dark', 'light', or 'adaptive'
    recentSearches: ["london", "paris", "new york"]
  };

  // --- SVG Weather Icon Library ---
  const iconLibrary = {
    sunny: () => `
      <svg viewBox="0 0 100 100">
        <defs>
          <radialGradient id="grad-sun" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#fff8e1"/>
            <stop offset="60%" stop-color="#ffa726"/>
            <stop offset="100%" stop-color="#f57c00"/>
          </radialGradient>
        </defs>
        <circle class="anim-sun" cx="50" cy="50" r="22" fill="url(#grad-sun)" />
        <g class="anim-sun" stroke="#ffa726" stroke-width="4" stroke-linecap="round">
          <line x1="50" y1="12" x2="50" y2="22" />
          <line x1="50" y1="78" x2="50" y2="88" />
          <line x1="12" y1="50" x2="22" y2="50" />
          <line x1="78" y1="50" x2="88" y2="50" />
          <line x1="23" y1="23" x2="30" y2="30" />
          <line x1="70" y1="70" x2="77" y2="77" />
          <line x1="77" y1="23" x2="70" y2="30" />
          <line x1="30" y1="70" x2="23" y2="77" />
        </g>
      </svg>
    `,
    rainy: () => `
      <svg viewBox="0 0 100 100">
        <defs>
          <linearGradient id="grad-cloud-rain" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#b0bec5"/>
            <stop offset="100%" stop-color="#37474f"/>
          </linearGradient>
        </defs>
        <path class="anim-cloud-drift-1" d="M30 62 A16 16 0 0 1 30 30 A22 22 0 0 1 68 26 A18 18 0 0 1 68 62 Z" fill="url(#grad-cloud-rain)" />
        <g stroke="#38bdf8" stroke-width="3" stroke-linecap="round">
          <line class="anim-rain-drop-1" x1="36" y1="66" x2="32" y2="78" />
          <line class="anim-rain-drop-2" x1="50" y1="70" x2="46" y2="82" />
          <line class="anim-rain-drop-3" x1="64" y1="66" x2="60" y2="78" />
        </g>
      </svg>
    `,
    snowy: () => `
      <svg viewBox="0 0 100 100">
        <defs>
          <linearGradient id="grad-cloud-snow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#cfd8dc"/>
            <stop offset="100%" stop-color="#546e7a"/>
          </linearGradient>
        </defs>
        <path class="anim-cloud-drift-1" d="M30 62 A16 16 0 0 1 30 30 A22 22 0 0 1 68 26 A18 18 0 0 1 68 62 Z" fill="url(#grad-cloud-snow)" />
        <g fill="#e0f7fa">
          <circle class="anim-snowflake-1" cx="36" cy="70" r="2.5" />
          <circle class="anim-snowflake-2" cx="50" cy="74" r="2" />
          <circle class="anim-snowflake-3" cx="64" cy="70" r="2.5" />
        </g>
      </svg>
    `,
    cloudy: () => `
      <svg viewBox="0 0 100 100">
        <defs>
          <linearGradient id="grad-cloud-c1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#cfd8dc"/>
            <stop offset="100%" stop-color="#78909c"/>
          </linearGradient>
          <linearGradient id="grad-cloud-c2" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#eceff1"/>
            <stop offset="100%" stop-color="#b0bec5"/>
          </linearGradient>
        </defs>
        <path class="anim-cloud-drift-2" d="M44 56 A12 12 0 0 1 44 32 A16 16 0 0 1 70 28 A14 14 0 0 1 70 56 Z" fill="url(#grad-cloud-c1)" opacity="0.75" />
        <path class="anim-cloud-drift-1" d="M26 62 A14 14 0 0 1 26 34 A18 18 0 0 1 58 30 A16 16 0 0 1 58 62 Z" fill="url(#grad-cloud-c2)" />
      </svg>
    `
  };

  // --- DOM Element References ---
  const DOM = {
    cityTitle: document.getElementById("city-title"),
    countryTitle: document.getElementById("country-title"),
    heroTemp: document.getElementById("hero-temp"),
    heroCondition: document.getElementById("hero-condition"),
    heroFeelsLike: document.getElementById("hero-feels-like"),
    heroWeatherVisual: document.getElementById("hero-weather-visual"),
    
    hourlyScroll: document.getElementById("hourly-scroll"),
    dailyList: document.getElementById("daily-list"),
    
    valUv: document.getElementById("val-uv"),
    labelUv: document.getElementById("label-uv"),
    uvProgress: document.getElementById("uv-progress"),
    
    valWind: document.getElementById("val-wind"),
    windDirArrow: document.getElementById("wind-dir-arrow"),
    
    valHumidity: document.getElementById("val-humidity"),
    humidityCircle: document.getElementById("humidity-circle"),
    
    valVisibility: document.getElementById("val-visibility"),
    
    valPressure: document.getElementById("val-pressure"),
    labelPressure: document.getElementById("label-pressure"),
    
    valSunrise: document.getElementById("val-sunrise"),
    valSunset: document.getElementById("val-sunset"),
    sunArcProgress: document.getElementById("sun-arc-progress"),
    sunArcDot: document.getElementById("sun-arc-dot"),
    
    // Header triggers
    locationTrigger: document.getElementById("header-location"),
    searchBtn: document.getElementById("search-btn"),
    settingsBtn: document.getElementById("settings-btn"),
    
    // Search Panel
    searchPanel: document.getElementById("search-panel"),
    searchCloseBtn: document.getElementById("search-close-btn"),
    searchInput: document.getElementById("search-input"),
    searchClearBtn: document.getElementById("search-clear-btn"),
    autocompleteSuggestions: document.getElementById("autocomplete-suggestions"),
    recentsGrid: document.getElementById("recents-grid"),
    recentsSection: document.getElementById("recents-section"),
    
    // Settings Panel
    settingsPanel: document.getElementById("settings-panel"),
    settingsCloseBtn: document.getElementById("settings-close-btn"),
    unitC: document.getElementById("unit-c"),
    unitF: document.getElementById("unit-f"),
    time12: document.getElementById("time-12"),
    time24: document.getElementById("time-24"),
    themeDark: document.getElementById("theme-dark"),
    themeLight: document.getElementById("theme-light"),
    themeAdaptive: document.getElementById("theme-adaptive"),
    refreshRate: document.getElementById("refresh-rate")
  };

  // --- Local Storage Sync ---
  function loadPersistedState() {
    const saved = localStorage.getItem("aeroweather_settings");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        state = { ...state, ...parsed };
      } catch (e) {
        console.error("Failed to load settings", e);
      }
    }
  }

  function saveState() {
    localStorage.setItem("aeroweather_settings", JSON.stringify(state));
  }

  // --- Utility Functions ---
  function convertTemp(celsius) {
    if (state.unit === "f") {
      return Math.round((celsius * 9) / 5 + 32);
    }
    return celsius;
  }

  function formatTime(timeStr) {
    if (state.timeFormat === "24") {
      return timeStr; // Database stores in 24h by default
    }
    const [hourStr, minStr] = timeStr.split(":");
    let hour = parseInt(hourStr);
    const ampm = hour >= 12 ? "PM" : "AM";
    hour = hour % 12;
    hour = hour ? hour : 12; // '0' becomes '12'
    return `${hour}:${minStr} ${ampm}`;
  }

  // --- Search Debouncing ---
  let debounceTimeout = null;
  function handleSearchInput(event) {
    const query = event.target.value.trim().toLowerCase();
    
    if (query.length > 0) {
      DOM.searchClearBtn.style.display = "block";
    } else {
      DOM.searchClearBtn.style.display = "none";
      DOM.autocompleteSuggestions.innerHTML = "";
      return;
    }

    clearTimeout(debounceTimeout);
    debounceTimeout = setTimeout(() => {
      renderSuggestions(query);
    }, 250);
  }

  // --- Render Functions ---

  // 1. Suggestions Dropdown
  function renderSuggestions(query) {
    DOM.autocompleteSuggestions.innerHTML = "";
    
    const matches = Object.keys(weatherData).filter(key => 
      key.includes(query) || weatherData[key].name.toLowerCase().includes(query)
    );

    if (matches.length === 0) {
      DOM.autocompleteSuggestions.innerHTML = `
        <div style="padding: 20px; text-align: center; color: var(--text-secondary);">
          No cities found matching "${query}"
        </div>
      `;
      return;
    }

    matches.forEach((key, index) => {
      const city = weatherData[key];
      const div = document.createElement("div");
      div.className = "suggestion-item";
      div.style.animationDelay = `${index * 0.05}s`;
      div.innerHTML = `
        <div class="suggestion-info">
          <span class="suggestion-city">${city.name}</span>
          <span class="suggestion-country">${city.country}</span>
        </div>
        <span class="suggestion-temp">${convertTemp(city.temp)}°</span>
      `;
      div.addEventListener("click", () => {
        selectCity(key);
      });
      DOM.autocompleteSuggestions.appendChild(div);
    });
  }

  // 2. Recent Searches grid
  function renderRecents() {
    DOM.recentsGrid.innerHTML = "";
    
    if (state.recentSearches.length === 0) {
      DOM.recentsSection.style.display = "none";
      return;
    }
    DOM.recentsSection.style.display = "block";

    state.recentSearches.forEach(cityKey => {
      const city = weatherData[cityKey];
      if (!city) return;

      const div = document.createElement("div");
      div.className = "recent-card";
      div.innerHTML = `
        <div class="recent-info-block">
          <span class="recent-city">${city.name}</span>
          <span class="recent-desc">${city.description}</span>
        </div>
        <div class="recent-weather-block">
          <div class="recent-icon">${iconLibrary[city.condition]()}</div>
          <span class="recent-temp">${convertTemp(city.temp)}°</span>
        </div>
      `;
      div.addEventListener("click", () => {
        selectCity(cityKey);
      });
      DOM.recentsGrid.appendChild(div);
    });
  }

  // Add city to history
  function addToRecents(cityKey) {
    state.recentSearches = state.recentSearches.filter(key => key !== cityKey);
    state.recentSearches.unshift(cityKey);
    if (state.recentSearches.length > 4) {
      state.recentSearches.pop();
    }
    saveState();
  }

  // Select location triggered
  function selectCity(cityKey) {
    state.currentCity = cityKey;
    addToRecents(cityKey);
    updateWeatherLayout();
    
    // Close search panel with anim
    DOM.searchPanel.classList.remove("open");
    DOM.searchInput.value = "";
    DOM.searchClearBtn.style.display = "none";
    DOM.autocompleteSuggestions.innerHTML = "";
  }

  // 3. Render Main Layout Elements
  function updateWeatherLayout() {
    const data = weatherData[state.currentCity];
    if (!data) return;

    // Apply Weather-Aware Colors & Theme
    applyThemeSettings(data.condition);

    // Hero details
    DOM.cityTitle.textContent = data.name;
    DOM.countryTitle.textContent = data.country;
    DOM.heroTemp.textContent = convertTemp(data.temp);
    DOM.heroCondition.textContent = data.description;
    DOM.heroFeelsLike.textContent = `Feels like ${convertTemp(data.feelsLike)}°`;
    DOM.heroWeatherVisual.innerHTML = iconLibrary[data.condition]();

    // Hourly Forecast Carousel
    DOM.hourlyScroll.innerHTML = "";
    data.hourly.forEach((hour, index) => {
      const card = document.createElement("div");
      card.className = `hourly-card ${index === 1 ? 'active' : ''}`;
      card.innerHTML = `
        <span class="hourly-time">${hour.time}</span>
        <div class="hourly-icon">${iconLibrary[hour.condition]()}</div>
        <span class="hourly-temp">${convertTemp(hour.temp)}°</span>
      `;
      DOM.hourlyScroll.appendChild(card);
    });

    // 7-day Forecast Accordion
    DOM.dailyList.innerHTML = "";
    
    // Let's compute weekly min/max to set range visual bar
    const allMaxes = data.daily.map(d => d.tempMax);
    const allMins = data.daily.map(d => d.tempMin);
    const absoluteMax = Math.max(...allMaxes);
    const absoluteMin = Math.min(...allMins);
    const totalRange = absoluteMax - absoluteMin || 1;

    data.daily.forEach((day, index) => {
      const row = document.createElement("div");
      row.className = "daily-row";
      
      // Calculate min/max percentages for relative bar alignment
      const minPercent = ((day.tempMin - absoluteMin) / totalRange) * 100;
      const maxPercent = ((day.tempMax - absoluteMin) / totalRange) * 100;
      const barWidth = maxPercent - minPercent;

      row.innerHTML = `
        <div class="daily-summary">
          <span class="daily-day">${day.day}</span>
          <div class="daily-row-icon-box">
            ${iconLibrary[day.condition]()}
          </div>
          <div class="daily-temp-range">
            <span class="temp-min">${convertTemp(day.tempMin)}°</span>
            <div class="temp-bar-bg">
              <div class="temp-bar-fill" style="left: ${minPercent}%; width: ${barWidth}%;"></div>
            </div>
            <span class="temp-max">${convertTemp(day.tempMax)}°</span>
          </div>
        </div>
        <div class="daily-details">
          <p class="daily-desc-text">${day.description} UV index is forecasted around ${data.uvIndex} today.</p>
        </div>
      `;

      // Accordion click handler
      row.querySelector(".daily-summary").addEventListener("click", () => {
        const isCurrentlyExpanded = row.classList.contains("expanded");
        
        // Collapse other rows first
        document.querySelectorAll(".daily-row").forEach(r => r.classList.remove("expanded"));
        
        if (!isCurrentlyExpanded) {
          row.classList.add("expanded");
        }
      });

      DOM.dailyList.appendChild(row);
    });

    // Metrics Dashboard Panels
    // UV index
    DOM.valUv.textContent = data.uvIndex;
    let uvLabel = "Low";
    if (data.uvIndex >= 8) uvLabel = "Very High";
    else if (data.uvIndex >= 6) uvLabel = "High";
    else if (data.uvIndex >= 3) uvLabel = "Moderate";
    DOM.labelUv.textContent = uvLabel;
    // Map 0-11 UV to percentage
    const uvPercent = Math.min((data.uvIndex / 11) * 100, 100);
    DOM.uvProgress.style.width = `${uvPercent}%`;

    // Wind Speed & direction
    DOM.valWind.textContent = data.windSpeed;
    // Animate arrow rotation relative to mock settings
    const randomRotation = Math.floor(Math.random() * 360);
    DOM.windDirArrow.style.transform = `rotate(${randomRotation}deg)`;

    // Humidity ring gauge
    DOM.valHumidity.textContent = data.humidity;
    // Stroke dasharray calculations. Base circle length = 2 * PI * r = 2 * 3.1415 * 15.9155 = 100
    // dashoffset represents remaining empty length
    DOM.humidityCircle.setAttribute("stroke-dasharray", `${data.humidity}, 100`);

    // Visibility
    DOM.valVisibility.textContent = data.visibility;

    // Pressure
    DOM.valPressure.textContent = data.pressure;
    DOM.labelPressure.textContent = data.pressure > 1013 ? "Normal stable air" : "Low pressure zone";

    // Sunrise Sunset times
    DOM.valSunrise.textContent = formatTime(data.sunrise);
    DOM.valSunset.textContent = formatTime(data.sunset);
    
    // Sun path arc calculation
    animateSunArc(data.sunrisePercent);
  }

  // Animate Sun along standard parabolic arc
  function animateSunArc(percent) {
    const arcLength = 282.7; // Approx length of arc SVG path
    const progressOffset = arcLength - (percent / 100) * arcLength;
    DOM.sunArcProgress.style.strokeDashoffset = progressOffset;

    // Calculate dot coordinates along SVG arc: width=100, height=45. Center is (50, 40). Radius is 45.
    // Angles: Sunrise starts at 180 deg (left), Sunset ends at 0 deg (right).
    // Angle in radians
    const angleRad = Math.PI - (percent / 100) * Math.PI;
    const dotX = 50 + 45 * Math.cos(angleRad);
    const dotY = 40 - 45 * Math.sin(angleRad); // negative since Y goes down in SVG

    // Apply with transition
    DOM.sunArcDot.setAttribute("cx", dotX);
    DOM.sunArcDot.setAttribute("cy", dotY);
  }

  // --- Theme Controller ---
  function applyThemeSettings(currentWeatherCondition) {
    // 1. Remove all weather themes
    document.body.classList.remove("weather-sunny", "weather-rainy", "weather-snowy", "weather-cloudy");

    // 2. Check settings configurations
    if (state.theme === "adaptive") {
      document.body.classList.add(`weather-${currentWeatherCondition}`);
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      // Direct dark or light mode
      document.documentElement.setAttribute("data-theme", state.theme);
      // Still apply ambient color tweaks subtly matching the weather in the background
      document.body.classList.add(`weather-${currentWeatherCondition}`);
    }
  }

  // --- UI Event Handlers ---
  function setupEventListeners() {
    
    // Panel Triggers
    DOM.locationTrigger.addEventListener("click", () => {
      renderRecents();
      DOM.searchPanel.classList.add("open");
      setTimeout(() => DOM.searchInput.focus(), 150);
    });

    DOM.searchBtn.addEventListener("click", () => {
      renderRecents();
      DOM.searchPanel.classList.add("open");
      setTimeout(() => DOM.searchInput.focus(), 150);
    });

    DOM.searchCloseBtn.addEventListener("click", () => {
      DOM.searchPanel.classList.remove("open");
      DOM.searchInput.value = "";
      DOM.autocompleteSuggestions.innerHTML = "";
    });

    DOM.searchInput.addEventListener("input", handleSearchInput);

    DOM.searchClearBtn.addEventListener("click", () => {
      DOM.searchInput.value = "";
      DOM.searchClearBtn.style.display = "none";
      DOM.autocompleteSuggestions.innerHTML = "";
      DOM.searchInput.focus();
    });

    DOM.settingsBtn.addEventListener("click", () => {
      // Set active settings segment UI markers
      updateSettingsUI();
      DOM.settingsPanel.classList.add("open");
    });

    DOM.settingsCloseBtn.addEventListener("click", () => {
      DOM.settingsPanel.classList.remove("open");
    });

    // Units toggling
    DOM.unitC.addEventListener("click", () => {
      state.unit = "c";
      saveState();
      updateSettingsUI();
      updateWeatherLayout();
    });
    DOM.unitF.addEventListener("click", () => {
      state.unit = "f";
      saveState();
      updateSettingsUI();
      updateWeatherLayout();
    });

    // Time format toggling
    DOM.time12.addEventListener("click", () => {
      state.timeFormat = "12";
      saveState();
      updateSettingsUI();
      updateWeatherLayout();
    });
    DOM.time24.addEventListener("click", () => {
      state.timeFormat = "24";
      saveState();
      updateSettingsUI();
      updateWeatherLayout();
    });

    // Theme selector options
    DOM.themeDark.addEventListener("click", () => {
      state.theme = "dark";
      saveState();
      updateSettingsUI();
      updateWeatherLayout();
    });
    DOM.themeLight.addEventListener("click", () => {
      state.theme = "light";
      saveState();
      updateSettingsUI();
      updateWeatherLayout();
    });
    DOM.themeAdaptive.addEventListener("click", () => {
      state.theme = "adaptive";
      saveState();
      updateSettingsUI();
      updateWeatherLayout();
    });
  }

  function updateSettingsUI() {
    // Units
    DOM.unitC.classList.toggle("active", state.unit === "c");
    DOM.unitF.classList.toggle("active", state.unit === "f");

    // Time format
    DOM.time12.classList.toggle("active", state.timeFormat === "12");
    DOM.time24.classList.toggle("active", state.timeFormat === "24");

    // Theme buttons
    DOM.themeDark.classList.toggle("active", state.theme === "dark");
    DOM.themeLight.classList.toggle("active", state.theme === "light");
    DOM.themeAdaptive.classList.toggle("active", state.theme === "adaptive");
  }

  // --- Initial System Orchestration ---
  loadPersistedState();
  setupEventListeners();
  updateWeatherLayout();

  // Simulate periodically refreshing stats (e.g. data refresh rates simulation)
  setInterval(() => {
    console.log("Simulating weather telemetry data refresh...");
    // Slightly tweak variables to display live feedback changes
    const data = weatherData[state.currentCity];
    if (data) {
      // random minor fluctuation
      data.temp += Math.random() > 0.5 ? 0.2 : -0.2;
      data.temp = Math.round(data.temp * 10) / 10;
      updateWeatherLayout();
    }
  }, 30000); // Tweak every 30s
});
