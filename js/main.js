/* =========================================================
   EVACUA PERÚ - LÓGICA E INTERACCIONES (SECCIÓN 5.3)
   Implementación de interacciones funcionales para las 30+ HU
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  // 1. NAVEGACIÓN STICKY, MENÚ DESPLEGABLE Y MÓVIL
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const navLinks = document.getElementById("navLinks");
  const dropdownParent = document.getElementById("funcionesDropdown");
  const dropdownTrigger = document.getElementById("dropdownTrigger");

  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener("click", () => {
      const open = navLinks.classList.toggle("mobile-open");
      mobileMenuBtn.setAttribute("aria-expanded", String(open));
    });
  }

  if (dropdownTrigger) {
    dropdownTrigger.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = dropdownParent.classList.toggle("open");
      dropdownTrigger.setAttribute("aria-expanded", String(open));
    });
  }

  document.addEventListener("click", () => {
    if (dropdownParent) dropdownParent.classList.remove("open");
  });

  // 2. ACCESIBILIDAD VISUAL (HU-50: Alto contraste + Texto ampliado)
// 2. ASISTENTE DE VOZ IA PARA DISCAPACIDAD VISUAL (WEB SPEECH)
  const btnVoice = document.getElementById("btnContrast");
  let isSpeaking = false;
  const synth = window.speechSynthesis;

  function getSpanishVoice() {
    if (!synth) return null;
    const voices = synth.getVoices();
    return (
      voices.find((v) => v.lang.includes("es-PE")) ||
      voices.find((v) => v.lang.includes("es-419")) ||
      voices.find((v) => v.lang.includes("es-ES")) ||
      voices.find((v) => v.lang.startsWith("es")) ||
      null
    );
  }

  function resetVoiceButton() {
    isSpeaking = false;
    if (btnVoice) {
      btnVoice.classList.remove("speaking-active");
      btnVoice.innerHTML = "🔊 <span>Asistente de Voz</span>";
    }
  }

  function speakText(text) {
    if (!("speechSynthesis" in window)) {
      alert("Tu navegador no soporta lectura por voz.");
      return;
    }

    // En móvil, solo cancelar si ya está hablando para no bloquear el primer toque
    if (synth.speaking || synth.pending) {
      synth.cancel();
    }

    setTimeout(() => {
      const utterance = new SpeechSynthesisUtterance(text);
      const voice = getSpanishVoice();
      if (voice) utterance.voice = voice;
      utterance.lang = "es-ES";
      utterance.rate = 1.0;
      utterance.pitch = 1.0;

      utterance.onstart = () => {
        isSpeaking = true;
        btnVoice.classList.add("speaking-active");
        btnVoice.innerHTML = "⏹️ <span>Detener Voz</span>";
      };

      utterance.onend = () => {
        resetVoiceButton();
      };

      utterance.onerror = () => {
        resetVoiceButton();
      };

      synth.speak(utterance);
    }, 60);
  }

  function buildPageSummary() {
    const pageTitle = document.querySelector("h1")?.innerText || "EvacuaPerú";
    const mainDesc = document.querySelector(".hero-subtitle, main p")?.innerText || "";
    const headings = Array.from(document.querySelectorAll("main h2, section h2"))
      .map((h) => h.innerText.trim())
      .filter(Boolean)
      .slice(0, 5);

    let summary = `Bienvenido al asistente de voz de EvacuaPerú. Estás en: ${pageTitle}. `;
    if (mainDesc) summary += `${mainDesc} `;
    if (headings.length > 0) {
      summary += `En esta página encontrarás las siguientes secciones: ${headings.join(", ")}. `;
    }
    summary += "Toca cualquier título, tarjeta o botón para escucharlo, o vuelve a presionar el botón inferior izquierdo para detener la voz.";
    return summary;
  }

  if (btnVoice) {
    btnVoice.addEventListener("click", (e) => {
      e.stopPropagation();
      if (isSpeaking || synth.speaking) {
        synth.cancel();
        resetVoiceButton();
      } else {
        // Feedback inmediato al tocar el botón
        btnVoice.innerHTML = "⏳ <span>Iniciando...</span>";
        speakText(buildPageSummary());
      }
    });

    document.addEventListener("click", (e) => {
      if (!isSpeaking) return;
      if (e.target.closest("#btnContrast")) return;

      const readable = e.target.closest("h1, h2, h3, p, li, .function-square, .step-card, .alert-card, button, a");
      if (readable && readable.innerText.trim().length > 2) {
        speakText(readable.innerText.trim());
      }
    });

    if (synth && synth.onvoiceschanged !== undefined) {
      synth.onvoiceschanged = getSpanishVoice;
    }
  }

  // 3. CAMBIO DE PESTAÑAS EN DEMO DESDE MENÚ DESPLEGABLE Y CUADRADOS DE FUNCIONES
  const tabButtons = document.querySelectorAll(".demo-tab-btn");
  const tabPanels = document.querySelectorAll(".demo-panel");

  function activateDemoTab(tabId, autoStartNav = false) {
    tabButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.target === tabId);
    });
    tabPanels.forEach((panel) => {
      panel.classList.toggle("active", panel.id === tabId);
    });
    if (autoStartNav) {
      startStepByStepNavigation();
    }
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => activateDemoTab(btn.dataset.target));
  });

  document.querySelectorAll("[data-demo-tab]").forEach((link) => {
    link.addEventListener("click", () => {
      const targetTab = link.getAttribute("data-demo-tab");
      const startNav = link.getAttribute("data-start-nav") === "true";
      activateDemoTab(targetTab, startNav);
      if (navLinks) navLinks.classList.remove("mobile-open");
    });
  });

  // 4. MAPA INTERACTIVO, ZONAS SEGURAS Y RUTAS (HU-08 a HU-31)
  const zonesData = {
    A: {
      title: "Zona A: Parque Kennedy (Miraflores)",
      meta: "Espacio abierto • Altitud: 78 m s.n.m. • Distancia:",
      distance: "350 m (4 min a pie)",
      points: "250,305 430,305 430,190",
      steps: [
        { arrow: "➡️", text: "Avanza 180 m hacia el este por Av. Diagonal", rem: "350 m" },
        { arrow: "⬆️", text: "Gira a la izquierda y sube 170 m lejos de la costa", rem: "170 m" },
        { arrow: "🏁", text: "¡Llegaste a Zona Segura A (Parque Kennedy)!", rem: "0 m" }
      ]
    },
    B: {
      title: "Zona B: Parque Reducto N° 2",
      meta: "Zona segura amplia • Altitud: 85 m s.n.m. • Distancia:",
      distance: "620 m (7 min a pie)",
      points: "250,305 250,80 430,80",
      steps: [
        { arrow: "⬆️", text: "Dirígete al norte 320 m por vía peatonal despejada", rem: "620 m" },
        { arrow: "➡️", text: "Gira a la derecha 300 m hacia Parque Reducto", rem: "300 m" },
        { arrow: "🏁", text: "¡Llegaste a Zona Segura B (Parque Reducto)!", rem: "0 m" }
      ]
    },
    C: {
      title: "Zona C: Estadio Municipal",
      meta: "Punto de encuentro masivo • Altitud: 92 m s.n.m. • Distancia:",
      distance: "780 m (9 min a pie)",
      points: "250,305 585,305 585,190",
      steps: [
        { arrow: "➡️", text: "Camina 480 m hacia el interior por Av. Benavides", rem: "780 m" },
        { arrow: "⬆️", text: "Gira a la izquierda 300 m hasta el ingreso principal", rem: "300 m" },
        { arrow: "🏁", text: "¡Llegaste a Zona Segura C (Estadio Municipal)!", rem: "0 m" }
      ]
    }
  };

  let currentZone = "A";
  let currentStepIdx = -1;
  let voiceEnabled = false;
  let userCoords = { x: 250, y: 305 };

  const mainRouteLine = document.getElementById("mainRouteLine");
  const selectedZoneTitle = document.getElementById("selectedZoneTitle");
  const zoneDistanceText = document.getElementById("zoneDistanceText");
  const userPinGroup = document.getElementById("userPinGroup");

  function selectZone(zoneKey) {
    currentZone = zoneKey;
    const z = zonesData[zoneKey];
    selectedZoneTitle.textContent = z.title;
    zoneDistanceText.textContent = z.distance;

    // Actualizar polilínea desde ubicación actual del usuario
    const destCoords = zoneKey === "A" ? "430,190" : zoneKey === "B" ? "430,80" : "585,190";
    const midCoords = `${destCoords.split(",")[0]},${userCoords.y}`;
    mainRouteLine.setAttribute("points", `${userCoords.x},${userCoords.y} ${midCoords} ${destCoords}`);

    document.querySelectorAll(".zone-option").forEach((el) => {
      el.classList.toggle("selected", el.dataset.selectZone === zoneKey);
    });
  }

  document.querySelectorAll(".zone-option").forEach((opt) => {
    opt.addEventListener("click", () => selectZone(opt.dataset.selectZone));
  });

  document.querySelectorAll(".map-zone-pin").forEach((pin) => {
    pin.addEventListener("click", () => selectZone(pin.dataset.zone));
  });

  // Selección manual en mapa (HU-10)
  const svgMap = document.getElementById("interactiveMapSvg");
  if (svgMap) {
    svgMap.addEventListener("click", (e) => {
      if (e.target.closest(".map-zone-pin")) return;
      const rect = svgMap.getBoundingClientRect();
      const x = Math.round(((e.clientX - rect.left) / rect.width) * 680);
      const y = Math.round(((e.clientY - rect.top) / rect.height) * 390);
      userCoords = { x: Math.max(120, Math.min(640, x)), y: Math.max(40, Math.min(360, y)) };
      userPinGroup.setAttribute("transform", `translate(${userCoords.x}, ${userCoords.y})`);
      selectZone(currentZone);
    });
  }

  // Búsqueda de lugar (HU-11) y ubicación automática (HU-09)
  document.getElementById("btnSearchPlace")?.addEventListener("click", () => {
    const q = document.getElementById("mapSearchInput").value.trim();
    if (!q) return;
    userCoords = { x: 210, y: 240 };
    userPinGroup.setAttribute("transform", `translate(${userCoords.x}, ${userCoords.y})`);
    selectZone("A");
    alert(`Ubicación centrada en "${q}". Se recomienda Zona A.`);
  });

  document.getElementById("btnAutoLocate")?.addEventListener("click", () => {
    userCoords = { x: 250, y: 305 };
    userPinGroup.setAttribute("transform", "translate(250, 305)");
    selectZone("A");
  });

  // Recalcular ruta por obstáculo (HU-23, HU-39)
  document.getElementById("btnRecalculateRoute")?.addEventListener("click", () => {
    selectZone("B");
    alert("Ruta recalculada hacia Zona B (Parque Reducto N° 2) evitando el obstáculo reportado en Av. Diagonal.");
  });

  // Navegación paso a paso + voz (HU-25 a HU-31)
  function speakInstruction(text) {
    if (!voiceEnabled || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "es-PE";
    window.speechSynthesis.speak(utter);
  }

  function renderNavStep() {
    const steps = zonesData[currentZone].steps;
    const step = steps[currentStepIdx];
    document.getElementById("navArrowIcon").textContent = step.arrow;
    document.getElementById("navStepInstruction").textContent = step.text;
    document.getElementById("navRemainingText").textContent = `Distancia restante: ${step.rem}`;
    const pct = Math.round(((currentStepIdx + 1) / steps.length) * 100);
    document.getElementById("navProgressFill").style.width = `${pct}%`;
    speakInstruction(step.text);
  }

  function startStepByStepNavigation() {
    currentStepIdx = 0;
    renderNavStep();
  }

  document.getElementById("btnStartNavigation")?.addEventListener("click", startStepByStepNavigation);

  document.getElementById("btnNextStep")?.addEventListener("click", () => {
    const steps = zonesData[currentZone].steps;
    if (currentStepIdx < 0) {
      currentStepIdx = 0;
    } else if (currentStepIdx < steps.length - 1) {
      currentStepIdx++;
    } else {
      currentStepIdx = 0;
    }
    renderNavStep();
  });

  document.getElementById("btnVoiceGuide")?.addEventListener("click", (e) => {
    voiceEnabled = !voiceEnabled;
    e.target.textContent = voiceEnabled ? "🔊 Voz: ON" : "🔊 Voz: OFF";
    if (voiceEnabled && currentStepIdx >= 0) {
      speakInstruction(zonesData[currentZone].steps[currentStepIdx].text);
    }
  });

  // 5. PREPARACIÓN: SISMOS, TSUNAMIS, INUNDACIONES, MOCHILA Y SIMULADOR (HU-01 a HU-07)
  const hazardProtocols = {
    sismo: `
      <strong>Antes:</strong> Identifica zonas seguras internas (columnas y muros estructurales) y ten lista tu mochila.<br/><br/>
      <strong>Durante:</strong> Mantén la calma, aléjate de ventanas y objetos que puedan caer. No uses ascensores.<br/><br/>
      <strong>Después:</strong> Evacúa hacia la zona segura externa recomendada y revisa alertas oficiales.
    `,
    tsunami: `
      <strong>Antes:</strong> Conoce las vías de evacuación hacia zonas altas (> 30 m s.n.m.) si vives o visitas la costa.<br/><br/>
      <strong>Durante:</strong> Si el sismo te impide mantenerte en pie en el litoral, evacúa apenas termine el movimiento.<br/><br/>
      <strong>Después:</strong> Permanece en zona elevada hasta que la Dirección de Hidrografía cancele la alerta.
    `,
    inundacion: `
      <strong>Antes:</strong> Evita construir o transitar cerca de riberas de ríos y quebradas activas.<br/><br/>
      <strong>Durante:</strong> No cruces corrientes de agua a pie ni en vehículo; desconecta la energía eléctrica.<br/><br/>
      <strong>Después:</strong> Regresa solo cuando las autoridades confirmen que la estructura es segura.
    `
  };

  const hazardContentBox = document.getElementById("hazardContentBox");
  if (hazardContentBox) hazardContentBox.innerHTML = hazardProtocols.sismo;

  document.querySelectorAll("#hazardTypePills .stage-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      document.querySelectorAll("#hazardTypePills .stage-pill").forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      hazardContentBox.innerHTML = hazardProtocols[pill.dataset.hazard];
    });
  });

  // Mochila checklist (HU-05)
  document.querySelectorAll(".bp-check").forEach((chk) => {
    chk.addEventListener("change", () => {
      const total = document.querySelectorAll(".bp-check").length;
      const checked = document.querySelectorAll(".bp-check:checked").length;
      document.getElementById("backpackScore").textContent = `${checked} / ${total} listos`;
    });
  });

  // Simulador rápido (HU-06 / HU-07)
  document.querySelectorAll(".sim-choice").forEach((btn) => {
    btn.addEventListener("click", () => {
      const ok = btn.dataset.correct === "true";
      const fb = document.getElementById("simFeedback");
      fb.style.color = ok ? "#2E7D32" : "#D62828";
      fb.textContent = ok
        ? "✓ ¡Correcto! Primero protégete durante el movimiento y luego evacúa ordenadamente hacia la zona alta."
        : "✕ Riesgoso: Bajar escaleras durante un sismo fuerte aumenta el riesgo de caídas y aglomeraciones.";
    });
  });

  // 6. ALERTAS OFICIALES Y MODO EMERGENCIA (HU-32 a HU-37)
  document.getElementById("btnSimulateAlert")?.addEventListener("click", () => {
    const container = document.getElementById("alertsContainer");
    const div = document.createElement("div");
    div.className = "alert-card alert-critical";
    div.innerHTML = `
      <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px;">
        <strong>🚨 ALERTA TEMPRANA SASPe • SISMO EN CURSO</strong>
        <span style="font-size:12px; font-weight:700;">Fuente: IGP / INDECI • Justo ahora</span>
      </div>
      <p style="font-size:14px; margin-top:6px;">
        Ondas sísmicas detectadas. Ubíquese en zona segura interna y prepárese para evacuar hacia el punto de encuentro más cercano.
      </p>
    `;
    container.prepend(div);
  });

  const btnEmergencyMode = document.getElementById("btnEmergencyMode");
  btnEmergencyMode?.addEventListener("click", () => {
    const isActive = btnEmergencyMode.classList.toggle("active");
    document.body.classList.toggle("high-contrast", isActive);
    btnEmergencyMode.textContent = isActive
      ? "✓ Modo Emergencia ACTIVO (Salir)"
      : "🚨 Activar Modo Emergencia (HU-36)";
    if (isActive) {
      activateDemoTab("tab-mapa", true);
    }
  });

  // 7. REPORTES COMUNITARIOS (HU-41 a HU-44)
  document.getElementById("communityReportForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const type = document.getElementById("reportType").value;
    const loc = document.getElementById("reportLocation").value.trim();
    if (!loc) return;
    const list = document.getElementById("communityReportsList");
    const item = document.createElement("div");
    item.style.cssText = "background:#FFFFFF; padding:12px; border-radius:10px; border-left:4px solid #061E45;";
    item.innerHTML = `<strong>${type}</strong><div style="font-size:13px; color:#4A5568;">${loc} • Reportado recién (1 confirmación)</div>`;
    list.prepend(item);
    document.getElementById("reportLocation").value = "";
  });

  // 8. MODO SIN CONEXIÓN / OFFLINE (HU-45 a HU-48)
  document.getElementById("btnDownloadOffline")?.addEventListener("click", () => {
    const pkg = document.getElementById("offlineDistrictSelect").value;
    const list = document.getElementById("offlinePackagesList");
    const card = document.createElement("div");
    card.style.cssText = "background:#FFFFFF; padding:12px; border-radius:10px; border:1px solid #DCE3EC;";
    card.innerHTML = `<strong>✓ ${pkg}</strong><div style="font-size:12.5px; color:#2E7D32;">Descargado • Disponible sin conexión a internet</div>`;
    list.prepend(card);
  });

  let isOfflineSim = false;
  document.getElementById("btnToggleOfflineSim")?.addEventListener("click", () => {
    isOfflineSim = !isOfflineSim;
    const chip = document.getElementById("netStatusChip");
    if (isOfflineSim) {
      chip.className = "status-chip chip-offline";
      chip.textContent = "⚠️ Sin conexión • Usando mapas descargados (HU-47)";
    } else {
      chip.className = "status-chip chip-online";
      chip.textContent = "● Conectado (Datos actualizados)";
    }
  });

  // 9. SUBIDA DE FOTOS EN LA SECCIÓN EQUIPO (5 INTEGRANTES)
  document.querySelectorAll(".team-photo-input").forEach((input) => {
    input.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const slot = input.closest(".team-photo-slot");
        slot.innerHTML = `<img src="${ev.target.result}" alt="Foto del integrante" />`;
      };
      reader.readAsDataURL(file);
    });
  });

  // 10. MODALES (LOGIN / LUGARES GUARDADOS Y MATRIZ HU)
  function openModal(id) {
    document.getElementById(id)?.classList.add("open");
  }
  function closeModal(id) {
    document.getElementById(id)?.classList.remove("open");
  }

  ["btnOpenLogin", "btnHeroLogin", "btnHeroRegister"].forEach((btnId) => {
    document.getElementById(btnId)?.addEventListener("click", () => openModal("loginModal"));
  });

  document.getElementById("btnOpenHuMatrix")?.addEventListener("click", () => openModal("huMatrixModal"));

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
  });

  document.getElementById("loginForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    closeModal("loginModal");
    alert("¡Sesión iniciada! Tus lugares guardados y alertas están sincronizados.");
  });

  document.getElementById("btnSavePlace")?.addEventListener("click", () => {
    const placeName = prompt("Nombre para guardar esta ubicación (ej. Casa, Trabajo, Campus):", "Mi punto frecuente");
    if (!placeName) return;
    const ul = document.getElementById("savedPlacesModalList");
    const li = document.createElement("li");
    li.textContent = `📌 ${placeName} (Coordenadas guardadas)`;
    ul.appendChild(li);
    const count = ul.children.length;
    document.getElementById("savedCountChip").textContent = `💾 ${count} Lugares guardados`;
  });

  // 11. CHATBOT FLOTANTE CON IA (ACOMPAÑA EN TODA LA LANDING PAGE)
  const chatbotWindow = document.getElementById("chatbotWindow");
  const btnToggleChat = document.getElementById("btnToggleChat");
  const btnCloseChat = document.getElementById("btnCloseChat");
  const chatMessages = document.getElementById("chatMessages");
  const chatForm = document.getElementById("chatForm");
  const chatInput = document.getElementById("chatInput");

  btnToggleChat?.addEventListener("click", () => {
    chatbotWindow.classList.toggle("open");
    if (chatbotWindow.classList.contains("open")) chatInput.focus();
  });

  btnCloseChat?.addEventListener("click", () => {
    chatbotWindow.classList.remove("open");
  });

  function appendChatBubble(text, sender) {
    const div = document.createElement("div");
    div.className = `chat-msg ${sender}`;
    div.innerHTML = text;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function getBotReply(question) {
    const q = question.toLowerCase();
    if (q.includes("sismo") || q.includes("temblor") || q.includes("terremoto")) {
      return "🏚️ <strong>Ante un sismo:</strong><br/>1) Mantén la calma y ubícate junto a columnas o muros estructurales lejos de ventanas.<br/>2) No uses escaleras ni ascensores mientras tiembla.<br/>3) Al terminar, evacúa hacia la zona segura más cercana indicada en nuestro mapa.";
    }
    if (q.includes("tsunami") || q.includes("mar") || q.includes("playa") || q.includes("costa")) {
      return "🌊 <strong>Ante alerta de tsunami:</strong> Aléjate inmediatamente del litoral costero (La Punta, Costa Verde, Chorrillos) y dirígete a zonas altas superiores a 30 m s.n.m. siguiendo las rutas azules del mapa.";
    }
    if (q.includes("mochila")) {
      return "🎒 <strong>Mochila de emergencia básica:</strong> Agua embotellada (2L/persona), alimentos no perecibles, botiquín, linterna con pilas, radio portátil, silbato, copia de DNI y efectivo.";
    }
    if (q.includes("internet") || q.includes("conexion") || q.includes("offline") || q.includes("sin red")) {
      return "📶 <strong>Modo Sin Conexión:</strong> En la pestaña <em>Modo Sin Conexión</em> de la demo puedes descargar previamente el mapa y las rutas de tu distrito para navegar sin datos móviles.";
    }
    if (q.includes("ruta") || q.includes("zona segura") || q.includes("mapa")) {
      return "📍 <strong>Zonas Seguras:</strong> Ve a la sección <em>Probar demo → Mapa y Rutas</em>, selecciona tu ubicación y presiona <strong>Iniciar guía paso a paso</strong> para recibir flechas e indicaciones por voz.";
    }
    return "🤖 Puedo ayudarte con protocolos ante <strong>sismos, tsunamis o inundaciones</strong>, armado de <strong>mochila de emergencia</strong>, uso del <strong>modo sin conexión</strong> y búsqueda de <strong>zonas seguras</strong> en Lima y Callao.";
  }

  function handleUserQuestion(text) {
    if (!text.trim()) return;
    appendChatBubble(text, "user");
    setTimeout(() => {
      appendChatBubble(getBotReply(text), "bot");
    }, 350);
  }

  chatForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = chatInput.value;
    chatInput.value = "";
    handleUserQuestion(val);
  });

  document.querySelectorAll(".quick-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      handleUserQuestion(chip.dataset.q);
    });
  });
});
