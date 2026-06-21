/**
 * FRONTEND CONTROLLER: MindfulStudy Core Engine
 * Sistema Híbrido y Adaptativo Basado en Criterios Psicopedagógicos
 */

// Estado inicial de las métricas del usuario
let userMetrics = { satisfaction: 3, anxiety: 1, frustration: 1, energy: 3 };

// Variables de control del cronómetro general
let timerInterval = null;
let secondsLeft = 0;
let isPaused = false;
let isRestingMode = false; 

// Variables de asignación dinámica de tiempos
let calculatedStudyMinutes = 25;
let calculatedRestMinutes = 5;
let currentMethodName = "";

// Controladores de estado para flujos especiales paso a paso
let isFeynmanActive = false;
let currentFeynmanStep = 1;

let isCornellActive = false;
let currentCornellStep = 1;

// Configuración base de los pasos del Método Feynman
const feynmanSteps = {
    1: { title: "Paso 1: Elige el tema", desc: "Escribe el concepto o la idea que deseas aprender en la parte superior de una hoja de papel o un documento.", minutes: 10 },
    2: { title: "Paso 2: Explícalo como un maestro", desc: "Escribe o explica el tema en voz alta con un lenguaje claro y cotidiano, imaginando que se lo estás enseñando a un niño de 5 o 6 años. Evita los tecnicismos.", minutes: 10 },
    3: { title: "Paso 3: Identifica tus lagunas", desc: "Al simplificar la explicación, notarás dónde te trabas o usas palabras confusas. Vuelve a tu material de estudio y repasa esos vacíos.", minutes: 10 },
    4: { title: "Paso 4: Simplifica y revisa", desc: "Vuelve a redactar la explicación utilizando un lenguaje aún más básico. Repite hasta que puedas explicar todo de forma fluida.", minutes: 10 }
};

// Configuración de mapeo visual para las secciones del Método Cornell
const cornellSteps = {
    1: { name: "Encabezado", elementId: "cornell-view-header", borderClass: "border-indigo-400", bgClass: "bg-indigo-50/70", textClass: "text-indigo-700" },
    2: { name: "Columna de Notas (Derecha)", elementId: "cornell-view-notes", borderClass: "border-blue-400", bgClass: "bg-blue-50/70", textClass: "text-blue-700" },
    3: { name: "Columna de Ideas/Claves (Izquierda)", elementId: "cornell-view-keywords", borderClass: "border-amber-400", bgClass: "bg-amber-50/70", textClass: "text-amber-700" },
    4: { name: "Bloque de Resumen (Inferior)", elementId: "cornell-view-summary", borderClass: "border-emerald-400", bgClass: "bg-emerald-50/70", textClass: "text-emerald-700" }
};

// Inicialización de la app al cargar el DOM
document.addEventListener("DOMContentLoaded", () => {
    switchView('welcome');
});

/**
 * Enrutador básico de pantallas (vistas)
 */
function switchView(viewName) {
    document.querySelectorAll('.view-section').forEach(screen => {
        screen.classList.add('hidden');
    });
    const target = document.getElementById(`view-${viewName}`);
    if (target) target.classList.remove('hidden');
}

/**
 * Captura las métricas del formulario emocional e inicia el procesamiento de la IA
 */
function goToMethods(event) {
    if (event) event.preventDefault();
    
    const satInput = document.querySelector('input[name="metric_satisfaction"]:checked');
    const anxInput = document.querySelector('input[name="metric_anxiety"]:checked');
    const fruInput = document.querySelector('input[name="metric_frustration"]:checked');
    const nrgInput = document.querySelector('input[name="metric_energy"]:checked');

    userMetrics.satisfaction = satInput ? parseInt(satInput.value) : 3;
    userMetrics.anxiety = anxInput ? parseInt(anxInput.value) : 1; 
    userMetrics.frustration = fruInput ? parseInt(fruInput.value) : 1;
    userMetrics.energy = nrgInput ? parseInt(nrgInput.value) : 3;

    resetDecisionUI();
    calculateAILogic();
    switchView('feedback');
}

/**
 * MOTOR DE DECISIÓN ADAPTATIVO CON TIEMPOS DINÁMICOS SEGÚN TU MATRIZ EMOCIONAL
 */
function calculateAILogic() {
    isRestingMode = false;
    isFeynmanActive = false; 
    isCornellActive = false;

    // --- REGLA 1: ALTA FRUSTRACIÓN O (POCA ENERGÍA + MUCHA ANSIEDAD) -> MÉTODO POMODORO ---
    if (userMetrics.frustration >= 4 || (userMetrics.energy <= 2 && userMetrics.anxiety >= 4)) {
        currentMethodName = "Método Pomodoro";
        
        // Pomodoro de Rescate (Reducción drástica de fricción por bloqueo extremo)
        calculatedStudyMinutes = 15;
        calculatedRestMinutes = 10;
        
        document.getElementById('feedback-strategy-name').innerText = `🍅 Sugerencia: ${currentMethodName} (Bloque de Rescate)`;
        document.getElementById('feedback-instruction-text').innerText = 
            "Tu estado actual presenta alta frustración o una combinación crítica de ansiedad alta y baja energía. Te asignamos un Pomodoro de Rescate (15 min de estudio / 10 min de descanso). Esto baja drásticamente la barrera de entrada, te da micro-recompensas rápidas y te obliga a parar para romper el ciclo del bloqueo.";
    }
    else if (userMetrics.anxiety >= 3 || userMetrics.frustration >= 3) {
        // Ansiedad o frustración moderada -> Pomodoro con Ajuste de Seguridad
        currentMethodName = "Método Pomodoro";
        calculatedStudyMinutes = 20;
        calculatedRestMinutes = 7;
        
        document.getElementById('feedback-strategy-name').innerText = `🍅 Sugerencia: ${currentMethodName} (Ajuste Moderado)`;
        document.getElementById('feedback-instruction-text').innerText = 
            "Detectamos tensión o insatisfacción moderada. Ajustamos el Pomodoro a 20 minutos de enfoque y 7 de descanso para aliviar la presión intelectual sin perder la tracción del estudio.";
    }
    else if (userMetrics.energy <= 2) {
        // Solo energía baja -> Pomodoro con Descanso Extendido
        currentMethodName = "Método Pomodoro";
        calculatedStudyMinutes = 25;
        calculatedRestMinutes = 8;
        
        document.getElementById('feedback-strategy-name').innerText = `🍅 Sugerencia: ${currentMethodName} (Batería Baja)`;
        document.getElementById('feedback-instruction-text').innerText = 
            "Tu energía es baja pero tu mente está calmada. Mantenemos los 25 minutos estándar de enfoque, pero extendemos el descanso a 8 minutos para ayudarte a recargar de mejor manera.";
    }

    // --- REGLA 2: MUCHA ENERGÍA + ALTA MOTIVACIÓN/SATISFACCIÓN -> TÉCNICA DE FEYNMAN ---
    else if (userMetrics.energy >= 4 && userMetrics.satisfaction >= 4 && userMetrics.anxiety <= 2 && userMetrics.frustration <= 2) {
        isFeynmanActive = true; 
        currentFeynmanStep = 1;
        currentMethodName = "Técnica de Feynman";
        
        // Estado de Flow Máximo: Pasos estándar de 10 minutos
        feynmanSteps[1].minutes = 10;
        feynmanSteps[2].minutes = 10;
        feynmanSteps[3].minutes = 10;
        feynmanSteps[4].minutes = 10;
        calculatedRestMinutes = 5; 
        
        document.getElementById('feedback-strategy-name').innerText = `🧠 Sugerencia: ${currentMethodName} (Foco Máximo)`;
        document.getElementById('feedback-instruction-text').innerText = 
            "¡Mucha energía y alta motivación detectadas! Estás en el estado perfecto para destruir los temas más difíciles. Usaremos bloques estándar de 10 minutos por etapa para procesar y simplificar conceptos de alta complejidad intelectual.";
    }
    else if (userMetrics.energy >= 4 && (userMetrics.anxiety > 2 || userMetrics.satisfaction < 4)) {
        // Energía disponible, pero con ruido emocional o insatisfacción leve -> Feynman Protegido
        isFeynmanActive = true;
        currentFeynmanStep = 1;
        currentMethodName = "Técnica de Feynman";
        
        // Reducción preventiva del tiempo de exposición por paso
        feynmanSteps[1].minutes = 7;
        feynmanSteps[2].minutes = 7;
        feynmanSteps[3].minutes = 7;
        feynmanSteps[4].minutes = 7;
        calculatedRestMinutes = 8; 
        
        document.getElementById('feedback-strategy-name').innerText = `🧠 Sugerencia: ${currentMethodName} (Enfoque Protegido)`;
        document.getElementById('feedback-instruction-text').innerText = 
            "Tienes la energía mental para la comprensión profunda, pero tu satisfacción no es óptima. Reducimos el tiempo de cada paso a 7 minutos y extendemos el descanso a 8 minutos para evitar que aparezca la fatiga.";
    }

    // --- REGLA 3: ENERGÍA MEDIA + NECESIDAD DE ORDEN -> MÉTODO CORNELL ---
    else {
        isCornellActive = true;
        currentCornellStep = 1;
        currentMethodName = "Método de Cornell";
        
        if (userMetrics.satisfaction >= 4) {
            // Cornell Estándar
            calculatedRestMinutes = 5;
            document.getElementById('feedback-strategy-name').innerText = `📝 Sugerencia: ${currentMethodName} (Estructura Estándar)`;
            document.getElementById('feedback-instruction-text').innerText = 
                "Tu energía es media y estás libre de tensiones altas. El sistema te asigna Cornell con un descanso estándar de 5 minutos al finalizar. Te dará la estructura clara que necesitas para procesar información sin abrumarte.";
        } else {
            // Cornell Adaptado por insatisfacción o vulnerabilidad cognitiva
            calculatedRestMinutes = 10; 
            document.getElementById('feedback-strategy-name').innerText = `📝 Sugerencia: ${currentMethodName} (Estructura con Alivio)`;
            document.getElementById('feedback-instruction-text').innerText = 
                "Presentas un estado de ánimo o satisfacción baja con energía moderada. Seguiremos la guía paso a paso de Cornell para darte orden visual, pero expandiremos el descanso final a 10 minutos para despejar tu mente.";
        }
    }
}

/**
 * Ejecuta el método sugerido por el algoritmo adaptativo
 */
function acceptRecommendation() {
    document.getElementById('recommendation-panel').classList.add('hidden');
    document.getElementById('alternative-methods-panel').classList.add('hidden');
    
    if (isFeynmanActive) {
        initFeynmanWorkflow();
    } else if (isCornellActive) {
        initCornellWorkflow();
    } else {
        unlockAndStartTimer(calculatedStudyMinutes);
    }
}

/**
 * Despliega el catálogo manual de alternativas
 */
function showAlternativeMethods() {
    document.getElementById('alternative-methods-panel').classList.remove('hidden');
}

/**
 * Maneja la selección explícita del usuario desde el catálogo manual
 */
function selectManualMethod(methodName, studyMin, restMin) {
    document.getElementById('recommendation-panel').classList.add('hidden');
    document.getElementById('alternative-methods-panel').classList.add('hidden');
    
    isFeynmanActive = false;
    isCornellActive = false;

    if (methodName === 'Método Feynman') {
        isFeynmanActive = true;
        currentFeynmanStep = 1;
        calculatedRestMinutes = restMin;
        currentMethodName = methodName;
        initFeynmanWorkflow();
    } else if (methodName === 'Método de Cornell') {
        isCornellActive = true;
        currentCornellStep = 1;
        calculatedRestMinutes = restMin; 
        currentMethodName = methodName;
        initCornellWorkflow();
    } else {
        calculatedStudyMinutes = studyMin;
        calculatedRestMinutes = restMin;
        currentMethodName = methodName;
        unlockAndStartTimer(calculatedStudyMinutes);
    }
}

function showCustomTimeInputs() {
    const adjusterPanel = document.getElementById('custom-duration-adjuster');
    if (adjusterPanel) adjusterPanel.classList.remove('hidden');
}

function submitCustomDurations() {
    const studyInput = document.getElementById('manual-study-input');
    const restInput = document.getElementById('manual-rest-input');

    let customStudy = studyInput ? parseInt(studyInput.value) : 25;
    let customRest = restInput ? parseInt(restInput.value) : 5;

    isFeynmanActive = false; 
    isCornellActive = false;
    calculatedStudyMinutes = !isNaN(customStudy) && customStudy > 0 ? customStudy : 25;
    calculatedRestMinutes = !isNaN(customRest) && customRest > 0 ? customRest : 5;
    currentMethodName = `Personalizado (${calculatedStudyMinutes}/${calculatedRestMinutes} min)`;

    document.getElementById('recommendation-panel').classList.add('hidden');
    document.getElementById('alternative-methods-panel').classList.add('hidden');
    
    unlockAndStartTimer(calculatedStudyMinutes);
}

/**
 * =========================================================================
 * WORKFLOW EXCLUSIVO: TÉCNICA DE FEYNMAN (CON PLAZOS ASIGNADOS POR ETAPA)
 * =========================================================================
 */
function initFeynmanWorkflow() {
    isRestingMode = false;
    document.getElementById('feynman-steps-container').classList.remove('hidden');
    updateFeynmanUI();
    unlockAndStartTimer(feynmanSteps[currentFeynmanStep].minutes);
}

function updateFeynmanUI() {
    const step = feynmanSteps[currentFeynmanStep];
    document.getElementById('feynman-step-badge').innerText = `Paso ${currentFeynmanStep} de 4`;
    document.getElementById('feynman-step-title').innerText = step.title;
    document.getElementById('feynman-step-desc').innerText = step.desc;

    for (let i = 1; i <= 4; i++) {
        const dot = document.getElementById(`dot-f${i}`);
        if (dot) {
            if (i === currentFeynmanStep) dot.className = "w-2 h-2 rounded-full bg-indigo-400 scale-125 transition-all";
            else if (i < currentFeynmanStep) dot.className = "w-2 h-2 rounded-full bg-emerald-500 transition-all";
            else dot.className = "w-2 h-2 rounded-full bg-slate-600 transition-all";
        }
    }
}

/**
 * =========================================================================
 * WORKFLOW EXCLUSIVO: MÉTODO CORNELL (CONTROL TOTALMENTE MANUAL POR CLICS)
 * =========================================================================
 */
function initCornellWorkflow() {
    isRestingMode = false;
    document.getElementById('cornell-container').classList.remove('hidden');
    document.getElementById('standard-timer-panel').classList.add('hidden'); 
    document.getElementById('timer-controls').classList.add('hidden');
    
    const wrapper = document.getElementById('timer-wrapper');
    wrapper.classList.remove('hidden', 'opacity-40', 'pointer-events-none');
    document.getElementById('active-method-badge').innerText = `Método Activo: ${currentMethodName}`;
    
    updateCornellUI();
}

function updateCornellUI() {
    const stepInfo = cornellSteps[currentCornellStep];
    document.getElementById('cornell-step-badge').innerText = `Sección Activa: ${stepInfo.name}`;

    // Opacar estructuralmente todos los contenedores de la maqueta
    Object.values(cornellSteps).forEach(step => {
        const block = document.getElementById(step.elementId);
        if (block) {
            block.className = "border-2 border-dashed border-slate-300 bg-slate-50 p-2 rounded text-center opacity-30 transition-all";
            if(step.elementId === 'cornell-view-keywords') block.className = "col-span-1 border-2 border-dashed border-slate-300 bg-slate-50 p-2 rounded flex flex-col justify-center items-center text-center opacity-30 transition-all";
            if(step.elementId === 'cornell-view-notes') block.className = "col-span-2 border-2 border-dashed border-slate-300 bg-slate-50 p-2 rounded flex flex-col justify-center items-center text-center opacity-30 transition-all";
        }
    });

    // Encender, colorear y dar foco a la sección que el usuario debe trabajar ahora
    const activeBlock = document.getElementById(stepInfo.elementId);
    if (activeBlock) {
        let baseLayout = "border-2 border-dashed p-2 rounded text-center opacity-100 scale-[1.01] shadow-sm transition-all ";
        if (stepInfo.elementId === 'cornell-view-keywords') baseLayout = "col-span-1 border-2 border-dashed p-2 rounded flex flex-col justify-center items-center text-center opacity-100 scale-[1.01] shadow-sm transition-all ";
        if (stepInfo.elementId === 'cornell-view-notes') baseLayout = "col-span-2 border-2 border-dashed p-2 rounded flex flex-col justify-center items-center text-center opacity-100 scale-[1.01] shadow-sm transition-all ";
        
        activeBlock.className = baseLayout + `${stepInfo.borderClass} ${stepInfo.bgClass} ${stepInfo.textClass}`;
    }
}

function nextCornellStep() {
    if (currentCornellStep < 4) {
        currentCornellStep++;
        updateCornellUI();
    } else {
        // Transición automática al descanso una vez construida y resumida toda la hoja
        isRestingMode = true;
        document.getElementById('cornell-container').classList.add('hidden');
        document.getElementById('standard-timer-panel').classList.remove('hidden');
        
        const statusLabel = document.getElementById('timer-status');
        statusLabel.innerText = "🚨 Tiempo de Descanso Activo";
        statusLabel.className = "text-xs uppercase font-bold tracking-widest text-amber-400 mb-2 block";
        
        alert(`🎉 ¡Has completado todas las secciones del Método Cornell! Iniciando descanso adaptativo de ${calculatedRestMinutes} minutos.`);
        startTimer(calculatedRestMinutes);
    }
}

/**
 * Unlocks e inicializa el contenedor del cronómetro general
 */
function unlockAndStartTimer(minutes) {
    document.getElementById('standard-timer-panel').classList.remove('hidden');
    document.getElementById('timer-controls').classList.remove('hidden');
    const wrapper = document.getElementById('timer-wrapper');
    wrapper.classList.remove('hidden', 'opacity-40', 'pointer-events-none');
    
    document.getElementById('active-method-badge').innerText = `Método Activo: ${currentMethodName}`;
    startTimer(minutes);
}

/**
 * Resetea y limpia toda la interfaz interna de decisiones
 */
function resetDecisionUI() {
    clearInterval(timerInterval);
    document.getElementById('recommendation-panel').classList.remove('hidden');
    document.getElementById('alternative-methods-panel').classList.add('hidden');
    document.getElementById('feynman-steps-container').classList.add('hidden');
    document.getElementById('cornell-container').classList.add('hidden');
    
    const adjusterPanel = document.getElementById('custom-duration-adjuster');
    if (adjusterPanel) adjusterPanel.classList.add('hidden');

    const wrapper = document.getElementById('timer-wrapper');
    wrapper.classList.add('hidden', 'opacity-40', 'pointer-events-none');
}

/**
 * =========================================================================
 * MAQUINARIA RECORRENTE DEL CRONÓMETRO GLOBAL
 * =========================================================================
 */
function startTimer(minutes) {
    clearInterval(timerInterval);
    secondsLeft = minutes * 60;
    isPaused = false;
    document.getElementById('btn-timer-toggle').innerText = "Pausar";
    updateTimerDisplay();

    timerInterval = setInterval(() => {
        if (!isPaused) {
            secondsLeft--;
            updateTimerDisplay();

            if (secondsLeft <= 0) {
                clearInterval(timerInterval);
                handleTimerCompletion();
            }
        }
    }, 1000);
}

function updateTimerDisplay() {
    const mins = Math.floor(secondsLeft / 60).toString().padStart(2, '0');
    const secs = (secondsLeft % 60).toString().padStart(2, '0');
    document.getElementById('timer-display').innerText = `${mins}:${secs}`;
}

function toggleTimer() {
    isPaused = !isPaused;
    document.getElementById('btn-timer-toggle').innerText = isPaused ? "Reanudar" : "Pausar";
}

function resetCurrentTimer() {
    if (isRestingMode) startTimer(calculatedRestMinutes);
    else if (isFeynmanActive) startTimer(feynmanSteps[currentFeynmanStep].minutes);
    else startTimer(calculatedStudyMinutes);
}

/**
 * CICLO ADAPTATIVO RECURRENTE: Maneja los cierres de bloques de enfoque y descansos
 */
function handleTimerCompletion() {
    const statusLabel = document.getElementById('timer-status');
    const checkinTitle = document.getElementById('view-checkin').querySelector('h2');
    
    if (!isRestingMode) {
        // ESCENARIO A: Fin de un bloque de estudio
        if (isFeynmanActive) {
            if (currentFeynmanStep < 4) {
                alert(`🎯 ¡Paso ${currentFeynmanStep} completado! Avanzando en la Técnica Feynman.`);
                currentFeynmanStep++;
                updateFeynmanUI();
                startTimer(feynmanSteps[currentFeynmanStep].minutes);
            } else {
                isRestingMode = true;
                statusLabel.innerText = "🚨 Tiempo de Descanso Activo";
                statusLabel.className = "text-xs uppercase font-bold tracking-widest text-amber-400 mb-2 block";
                alert(`🎉 ¡Completaste todos los pasos de Feynman! Iniciando descanso de ${calculatedRestMinutes} minutos.`);
                startTimer(calculatedRestMinutes);
            }
        } else {
            // Cierre estándar de Pomodoro / Personalizados
            isRestingMode = true;
            statusLabel.innerText = "🚨 Tiempo de Descanso Activo";
            statusLabel.className = "text-xs uppercase font-bold tracking-widest text-amber-400 mb-2 block";
            alert(`🎉 ¡Bloque terminado! Iniciando descanso asignado de ${calculatedRestMinutes} minutos.`);
            startTimer(calculatedRestMinutes);
        }
    } else {
        // ESCENARIO B: Fin del tiempo de descanso -> Bucle de Retroalimentación Emocional
        isRestingMode = false;
        isFeynmanActive = false; 
        isCornellActive = false;
        currentFeynmanStep = 1;
        currentCornellStep = 1;
        
        document.getElementById('metrics-form').reset();
        if (checkinTitle) checkinTitle.innerText = "¡Ciclo completado con éxito! Evalúa tu estado actual:";
        
        alert("¡Tu descanso ha concluido! Por favor, vuelve a registrar tus emociones para adaptar el siguiente bloque.");
        switchView('checkin');
    }
}

/**
 * Aborta la sesión actual limpiando hilos y regresando al inicio
 */
function abortSession() {
    if (confirm("¿Seguro que deseas abortar la sesión? Perderás el progreso del bloque actual.")) {
        clearInterval(timerInterval);
        isFeynmanActive = false;
        isCornellActive = false;
        currentFeynmanStep = 1;
        currentCornellStep = 1;
        document.getElementById('metrics-form').reset();
        switchView('welcome');
    }
}