// Variables globales
let simulationRunning = false;
let simulationPaused = false;
let simulationInterval;
let currentStep = 0;
let heroSimulationInterval;

// Inicialización cuando se carga la página
document.addEventListener('DOMContentLoaded', function() {
    initializeNavigation();
    initializeAnimations();
    startHeroSimulation();
    initializeSkillBars();
});

// Navegación suave
function initializeNavigation() {
    // Navegación suave al hacer clic en los enlaces
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            scrollToSection(targetId);
        });
    });

    // Cambiar estilo de navegación al hacer scroll
    window.addEventListener('scroll', function() {
        const navbar = document.querySelector('.navbar');
        if (window.scrollY > 100) {
            navbar.style.background = 'rgba(255, 255, 255, 0.98)';
            navbar.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.1)';
        } else {
            navbar.style.background = 'rgba(255, 255, 255, 0.95)';
            navbar.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
        }
    });

    // Menú hamburguesa para móviles
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            hamburger.classList.toggle('active');
        });
    }
}

// Función para scroll suave a secciones
function scrollToSection(sectionId) {
    const element = document.getElementById(sectionId);
    if (element) {
        const offsetTop = element.offsetTop - 80; // Ajuste para la navbar fija
        window.scrollTo({
            top: offsetTop,
            behavior: 'smooth'
        });
    }
}

// Animaciones de entrada
function initializeAnimations() {
    // Intersection Observer para animaciones al hacer scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                
                // Animar barras de progreso si están en la sección de resultados
                if (entry.target.classList.contains('achievements')) {
                    animateSkillBars();
                }
            }
        });
    }, observerOptions);

    // Observar elementos para animaciones
    document.querySelectorAll('.info-card, .component-card, .result-card, .achievements').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'all 0.6s ease';
        observer.observe(el);
    });
}

// Simulación en el hero
function startHeroSimulation() {
    let step = 0;
    const lights = {
        red1: document.getElementById('light-red-1'),
        yellow1: document.getElementById('light-yellow-1'),
        green1: document.getElementById('light-green-1'),
        red2: document.getElementById('light-red-2'),
        yellow2: document.getElementById('light-yellow-2'),
        green2: document.getElementById('light-green-2')
    };
    const airplane = document.getElementById('airplane');
    const pins = document.querySelectorAll('.pin');

    function runHeroSequence() {
        // Resetear todo
        Object.values(lights).forEach(light => light.classList.remove('active'));
        airplane.classList.remove('moving');
        pins.forEach(pin => pin.classList.remove('active'));

        setTimeout(() => {
            // Paso 1: LEDs rojos (pines 13 y 7)
            lights.red1.classList.add('active');
            lights.red2.classList.add('active');
            document.querySelector('[data-pin="13"]').classList.add('active');
            document.querySelector('[data-pin="7"]').classList.add('active');
        }, 500);

        setTimeout(() => {
            // Paso 2: LEDs amarillos (pines 12 y 6)
            lights.yellow1.classList.add('active');
            lights.yellow2.classList.add('active');
            document.querySelector('[data-pin="12"]').classList.add('active');
            document.querySelector('[data-pin="6"]').classList.add('active');
        }, 2500);

        setTimeout(() => {
            // Paso 3: LEDs verdes + movimiento (pines 8, 5, 2)
            lights.green1.classList.add('active');
            lights.green2.classList.add('active');
            airplane.classList.add('moving');
            document.querySelector('[data-pin="8"]').classList.add('active');
            document.querySelector('[data-pin="5"]').classList.add('active');
            document.querySelector('[data-pin="2"]').classList.add('active');
        }, 4500);
    }

    // Ejecutar la secuencia inmediatamente y luego cada 8 segundos
    runHeroSequence();
    heroSimulationInterval = setInterval(runHeroSequence, 8000);
}

// Simulación detallada
function startDetailedSimulation() {
    if (simulationRunning) return;
    
    simulationRunning = true;
    simulationPaused = false;
    currentStep = 0;
    
    // Actualizar botones
    document.getElementById('start-sim').disabled = true;
    document.getElementById('pause-sim').disabled = false;
    document.getElementById('stop-sim').disabled = false;
    
    // Resetear luces
    resetSimulationLights();
    
    // Iniciar secuencia
    runSimulationStep();
}

function pauseSimulation() {
    if (!simulationRunning) return;
    
    simulationPaused = !simulationPaused;
    const pauseBtn = document.getElementById('pause-sim');
    
    if (simulationPaused) {
        clearTimeout(simulationInterval);
        pauseBtn.innerHTML = '<i class="fas fa-play"></i> Continuar';
        updateStatus('Simulación Pausada', 'warning');
    } else {
        pauseBtn.innerHTML = '<i class="fas fa-pause"></i> Pausar';
        runSimulationStep();
    }
}

function stopSimulation() {
    simulationRunning = false;
    simulationPaused = false;
    clearTimeout(simulationInterval);
    
    // Resetear botones
    document.getElementById('start-sim').disabled = false;
    document.getElementById('pause-sim').disabled = true;
    document.getElementById('stop-sim').disabled = true;
    document.getElementById('pause-sim').innerHTML = '<i class="fas fa-pause"></i> Pausar';
    
    // Resetear simulación
    resetSimulationLights();
    updateStatus('Simulación Detenida', 'danger');
    currentStep = 0;
    updateTimelineStep(0);
}

function resetSimulation() {
    stopSimulation();
    setTimeout(() => {
        updateStatus('Sistema Listo', 'success');
    }, 500);
}

function runSimulationStep() {
    if (!simulationRunning || simulationPaused) return;
    
    const steps = [
        {
            duration: 2000,
            action: () => {
                // Paso 1: LEDs rojos
                document.getElementById('sim-red-1').classList.add('active');
                document.getElementById('sim-red-2').classList.add('active');
                updateStatus('LEDs Rojos Activos - Espera', 'danger');
                updateTimelineStep(1);
            }
        },
        {
            duration: 2000,
            action: () => {
                // Paso 2: LEDs amarillos (mantener rojos)
                document.getElementById('sim-yellow-1').classList.add('active');
                document.getElementById('sim-yellow-2').classList.add('active');
                updateStatus('LEDs Amarillos Activos - Preparación', 'warning');
                updateTimelineStep(2);
            }
        },
        {
            duration: 4000,
            action: () => {
                // Paso 3: LEDs verdes + buzzer + motor
                document.getElementById('sim-green-1').classList.add('active');
                document.getElementById('sim-green-2').classList.add('active');
                document.getElementById('sim-airplane').classList.add('moving');
                document.getElementById('audio-indicator').classList.add('active');
                updateStatus('Despegue Autorizado - Motor y Buzzer Activos', 'success');
                updateTimelineStep(3);
                
                // Simular sonido del buzzer
                playBuzzerSound();
            }
        },
        {
            duration: 1000,
            action: () => {
                // Paso 4: Apagar todo
                resetSimulationLights();
                updateStatus('Secuencia Completada - Reiniciando', 'info');
                updateTimelineStep(4);
                
                // Reiniciar si la simulación sigue corriendo
                if (simulationRunning) {
                    currentStep = 0;
                    simulationInterval = setTimeout(() => runSimulationStep(), 2000);
                }
            }
        }
    ];
    
    if (currentStep < steps.length) {
        steps[currentStep].action();
        simulationInterval = setTimeout(() => {
            currentStep++;
            runSimulationStep();
        }, steps[currentStep].duration);
    }
}

function resetSimulationLights() {
    // Apagar todas las luces
    document.querySelectorAll('.sim-light').forEach(light => {
        light.classList.remove('active');
    });
    
    // Resetear avión
    document.getElementById('sim-airplane').classList.remove('moving');
    
    // Apagar indicador de audio
    document.getElementById('audio-indicator').classList.remove('active');
}

function updateStatus(message, type) {
    const statusText = document.getElementById('status-text');
    const statusIcon = document.getElementById('status-icon');
    
    statusText.textContent = message;
    
    // Remover clases anteriores
    statusIcon.className = 'fas fa-circle';
    
    // Agregar nueva clase según el tipo
    switch(type) {
        case 'success':
            statusIcon.style.color = '#10b981';
            break;
        case 'warning':
            statusIcon.style.color = '#f59e0b';
            break;
        case 'danger':
            statusIcon.style.color = '#ef4444';
            break;
        case 'info':
            statusIcon.style.color = '#3b82f6';
            break;
        default:
            statusIcon.style.color = '#6b7280';
    }
}

function updateTimelineStep(step) {
    // Remover clase active de todos los elementos
    document.querySelectorAll('.timeline-item').forEach(item => {
        item.classList.remove('active');
    });
    
    // Agregar clase active al paso actual
    if (step > 0) {
        const currentItem = document.querySelector(`[data-step="${step}"]`);
        if (currentItem) {
            currentItem.classList.add('active');
        }
    }
}

function playBuzzerSound() {
    // Crear un contexto de audio para simular el buzzer
    if (typeof AudioContext !== 'undefined' || typeof webkitAudioContext !== 'undefined') {
        const AudioContextClass = AudioContext || webkitAudioContext;
        const audioContext = new AudioContextClass();
        
        // Crear oscilador para simular el buzzer
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(2300, audioContext.currentTime); // 2.3kHz como el buzzer real
        oscillator.type = 'square'; // Onda cuadrada para simular buzzer piezoeléctrico
        
        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
    }
}

// Pestañas de código
function showCodeTab(tabName) {
    // Ocultar todas las pestañas
    document.querySelectorAll('.code-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Remover clase active de todos los botones
    document.querySelectorAll('.tab-button').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Mostrar la pestaña seleccionada
    document.getElementById(tabName + '-code').classList.add('active');
    
    // Activar el botón correspondiente
    event.target.classList.add('active');
}

// Barras de progreso de habilidades
function initializeSkillBars() {
    const progressBars = document.querySelectorAll('.progress-bar');
    progressBars.forEach(bar => {
        bar.style.width = '0%';
    });
}

function animateSkillBars() {
    const progressBars = document.querySelectorAll('.progress-bar');
    
    progressBars.forEach((bar, index) => {
        const targetWidth = bar.getAttribute('data-progress') + '%';
        
        setTimeout(() => {
            bar.style.width = targetWidth;
        }, index * 200); // Animar una por una con delay
    });
}

// Efectos de hover para componentes
document.addEventListener('DOMContentLoaded', function() {
    const componentCards = document.querySelectorAll('.component-card');
    
    componentCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
});

// Función para iniciar simulación desde el botón del hero
function startSimulation() {
    scrollToSection('simulacion');
    setTimeout(() => {
        startDetailedSimulation();
    }, 1000);
}

// Efectos de partículas en el hero (opcional)
function createParticles() {
    const hero = document.querySelector('.hero');
    const particleCount = 50;
    
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.cssText = `
            position: absolute;
            width: 2px;
            height: 2px;
            background: rgba(255, 255, 255, 0.5);
            border-radius: 50%;
            pointer-events: none;
            animation: float ${Math.random() * 3 + 2}s infinite ease-in-out;
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            animation-delay: ${Math.random() * 2}s;
        `;
        hero.appendChild(particle);
    }
}

// Agregar estilos CSS para las partículas
const particleStyles = `
    @keyframes float {
        0%, 100% { transform: translateY(0px) rotate(0deg); opacity: 1; }
        50% { transform: translateY(-20px) rotate(180deg); opacity: 0.5; }
    }
    
    .particle {
        animation: float 4s infinite ease-in-out;
    }
`;

// Agregar los estilos al documento
const styleSheet = document.createElement('style');
styleSheet.textContent = particleStyles;
document.head.appendChild(styleSheet);

// Inicializar partículas
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(createParticles, 1000);
});

// Función para mostrar información detallada de componentes
function showComponentDetails(componentType) {
    const details = {
        arduino: {
            title: 'Arduino UNO R3',
            description: 'Microcontrolador basado en ATmega328P, ideal para proyectos educativos y prototipado.',
            specs: ['ATmega328P', '16 MHz', '14 pines digitales', '6 pines analógicos', '32KB Flash', '2KB SRAM'],
            price: '$120,000 COP'
        },
        leds: {
            title: 'LEDs de Señalización',
            description: 'Diodos emisores de luz de alta eficiencia para simular las luces de pista.',
            specs: ['Diámetro 5mm', '20mA corriente', 'Vida útil 50,000h', 'Colores: rojo, amarillo, verde'],
            price: '$6,000 COP'
        },
        buzzer: {
            title: 'Buzzer Piezoeléctrico',
            description: 'Transductor que convierte señales eléctricas en sonido para alertas.',
            specs: ['5V operación', '85dB volumen', '2.3kHz frecuencia', 'Bajo consumo'],
            price: '$8,000 COP'
        },
        motor: {
            title: 'Motor DC + Driver',
            description: 'Motor de corriente continua con reductor y driver L293D para control preciso.',
            specs: ['6V nominal', '200 RPM', 'Control bidireccional', 'Driver L293D incluido'],
            price: '$47,000 COP'
        }
    };
    
    // Aquí podrías mostrar un modal o tooltip con la información detallada
    console.log('Mostrando detalles de:', details[componentType]);
}

// Smooth scrolling para navegación
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Lazy loading para imágenes (si las hubiera)
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.remove('lazy');
                imageObserver.unobserve(img);
            }
        });
    });

    document.querySelectorAll('img[data-src]').forEach(img => {
        imageObserver.observe(img);
    });
}

// Función para copiar código al portapapeles
function copyCode(button) {
    const codeBlock = button.nextElementSibling.querySelector('code');
    const text = codeBlock.textContent;
    
    navigator.clipboard.writeText(text).then(() => {
        button.textContent = '¡Copiado!';
        setTimeout(() => {
            button.innerHTML = '<i class="fas fa-copy"></i> Copiar';
        }, 2000);
    });
}

// Agregar botones de copiar a los bloques de código
document.addEventListener('DOMContentLoaded', function() {
    const codeBlocks = document.querySelectorAll('.code-tab pre');
    
    codeBlocks.forEach(block => {
        const copyButton = document.createElement('button');
        copyButton.innerHTML = '<i class="fas fa-copy"></i> Copiar';
        copyButton.className = 'copy-button';
        copyButton.style.cssText = `
            position: absolute;
            top: 10px;
            right: 10px;
            background: var(--primary-color);
            color: white;
            border: none;
            padding: 0.5rem 1rem;
            border-radius: 5px;
            cursor: pointer;
            font-size: 0.8rem;
            opacity: 0;
            transition: opacity 0.3s ease;
        `;
        
        block.style.position = 'relative';
        block.appendChild(copyButton);
        
        block.addEventListener('mouseenter', () => {
            copyButton.style.opacity = '1';
        });
        
        block.addEventListener('mouseleave', () => {
            copyButton.style.opacity = '0';
        });
        
        copyButton.addEventListener('click', () => copyCode(copyButton));
    });
});

// Performance optimization: Debounce scroll events
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Aplicar debounce al scroll
const debouncedScroll = debounce(() => {
    // Aquí van las funciones que se ejecutan en scroll
}, 10);

window.addEventListener('scroll', debouncedScroll);

// Cleanup al salir de la página
window.addEventListener('beforeunload', function() {
    if (heroSimulationInterval) {
        clearInterval(heroSimulationInterval);
    }
    if (simulationInterval) {
        clearTimeout(simulationInterval);
    }
});