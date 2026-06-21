/**
 * BACKEND MOCK: Capa Lógica y Core Algorítmico de MindfulStudy
 */

// Estructuras de almacenamiento local simulado
const MindfulBackend = {
    getProfile: () => {
        const data = localStorage.getItem('ms_profile');
        return data ? JSON.parse(data) : { universidad: 'UAI', carrera: 'Civil Informática', anio: '4', vark: 'visual' };
    },
    saveProfile: (profile) => {
        localStorage.setItem('ms_profile', JSON.stringify(profile));
    },
    getTasks: () => {
        const data = localStorage.getItem('ms_tasks');
        return data ? JSON.parse(data) : [];
    },
    saveTasks: (tasks) => {
        localStorage.setItem('ms_tasks', JSON.stringify(tasks));
    },

    /**
     * CORE ALGORÍTMICO: El Árbol de Decisión Adaptativo (Secreto Comercial)
     * Procesa las variables fisiológicas/emocionales y retorna el plan de estudio óptimo.
     */
    processDecisionTree: (inputs) => {
        const { frustracion, energia, complejidad, tiempoDisponible } = inputs;
        
        let output = {
            metodoSugerido: "",
            tiempoBloque: 25,
            tiempoDescanso: 5,
            necesitaContencion: false,
            instrucciones: ""
        };

        // RAMA 1: FRUSTRACIÓN O ANSIEDAD ALTA (Puntuación 3 a 5)
        if (frustracion >= 3) {
            output.necesitaContencion = true;
            
            if (energia >= 3) {
                // Energía alta + frustración alta = Ansiedad/Agobio por sobrecarga
                output.metodoSugerido = "Desglose por Micro-Metas + Pomodoro Invertido";
                output.tiempoBloque = 20; 
                output.tiempoDescanso = 7;
                output.instrucciones = "Tu mente está saturada por la dificultad percibida. El algoritmo redujo el tiempo de enfoque a 20 minutos. Divide la tarea en metas minúsculas que completen menos de 20 min para disolver la parálisis por análisis.";
            } else {
                // Energía baja + frustración alta = Riesgo inminente de procrastinación o burnout
                output.metodoSugerido = "Pausa Somática Inicial + Sesión de Estudio Pasivo";
                output.tiempoBloque = 15;
                output.tiempoDescanso = 10;
                output.instrucciones = "Alerta de Fatiga Emocional. Es mandatorio iniciar con un ejercicio de respiración o enraizamiento en la pestaña 'Contención'. No intentes memorizar contenido duro ahora; usa flashcards o lecturas ligeras por 15 minutos.";
            }
        } 
        // RAMA 2: FRUSTRACIÓN BAJA/NORMAL (Puntuación 1 a 2)
        else {
            if (complejidad === "Alta") {
                // Mente calmada pero el contenido es denso y difícil
                output.metodoSugerido = "Método Feynman de Comprensión Profunda";
                output.tiempoBloque = 45;
                output.tiempoDescanso = 10;
                output.instrucciones = "Aprovecha que tus niveles de frustración son bajos. Estudia el material denso durante 45 minutos continuos y luego simula explicárselo a un compañero de primer año para fijar los conocimientos.";
            } else {
                // Estado ideal: Calma, energía balanceada y tarea rutinaria
                output.metodoSugerido = "Bloque de Enfoque Flujo Estándar (Modo Flow)";
                output.tiempoBloque = 25;
                output.tiempoDescanso = 5;
                output.instrucciones = "Entorno óptimo de estudio. Ejecutaremos bloques tradicionales de 25 minutos. Mantén activados los bloqueadores de redes sociales integrados.";
            }
        }

        // Ajuste en base al tiempo libre disponible por el alumno
        if (tiempoDisponible < output.tiempoBloque) {
            output.tiempoBloque = tiempoDisponible;
            output.tiempoDescanso = 0;
        }

        return output;
    }
};