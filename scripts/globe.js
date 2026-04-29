/**
 * GLOBE.JS - THE 3D ENGINE
 * Responsibility: Initializing the Three.js scene, loading local textures, 
 * and constructing the high-fidelity Earth model.
 */

// Global variables for access by other modules
let scene, camera, renderer, globe, atmosphere, controls;

const initGlobe = () => {
    const container = document.getElementById('webgl-container');
    if (!container) return;

    // 1. SCENE & CAMERA SETUP
    scene = new THREE.Scene();
    
    // Wide field of view for cinematic feel
    camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 0, 35); // Initial camera distance

    // 2. RENDERER SETUP (Premium Settings)
    renderer = new THREE.WebGLRenderer({ 
        antialias: true, 
        alpha: true, // Transparent background to show CSS gradients
        powerPreference: "high-performance" 
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // 3. TEXTURE LOADING (LOCAL ASSETS)
    const loader = new THREE.TextureLoader();
    
    // We wrap this in a group so we can rotate the globe and atmosphere together
    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    // EARTH GEOMETRY
    const geometry = new THREE.SphereGeometry(10, 64, 64);
    
    // EARTH MATERIAL (Using all 3 maps for maximum realism)
    const material = new THREE.MeshPhongMaterial({
        map: loader.load('assets/textures/earth_color_map.jpg'),
        bumpMap: loader.load('assets/textures/earth_bump_map.jpg'),
        bumpScale: 0.15,
        specularMap: loader.load('assets/textures/earth_specular_map.png'),
        specular: new THREE.Color('grey'),
        shininess: 25
    });

    globe = new THREE.Mesh(geometry, material);
    globeGroup.add(globe);

    // 4. ATMOSPHERE LAYER (The Premium Glow)
    // A slightly larger sphere with back-side rendering for a soft outer halo
    const atmoGeometry = new THREE.SphereGeometry(10.4, 64, 64);
    const atmoMaterial = new THREE.MeshBasicMaterial({
        color: 0x4DA8DA, // Sky Blue
        transparent: true,
        opacity: 0.1,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending
    });
    atmosphere = new THREE.Mesh(atmoGeometry, atmoMaterial);
    globeGroup.add(atmosphere);

    // 5. LIGHTING (Cinematic "Studio" Lighting)
    // Ambient light for general visibility
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    // Directional light (The "Sun") to cast shadows and highlights
    const sunLight = new THREE.DirectionalLight(0xffffff, 1.2);
    sunLight.position.set(20, 15, 15);
    scene.add(sunLight);

    // Accent Point Light (Matches your Warm Orange brand color)
    const accentLight = new THREE.PointLight(0xe65c00, 0.8, 100);
    accentLight.position.set(-20, -10, 20);
    scene.add(accentLight);

    // 6. CONTROLS (Interaction)
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.enableZoom = false; // Prevents scroll interference
    controls.enablePan = false;

    // 7. RESPONSIVE POSITIONING
    // On desktop, we shift the globe to the right. On mobile, we center it.
    const updatePosition = () => {
        if (window.innerWidth > 992) {
            globeGroup.position.x = 8; 
        } else {
            globeGroup.position.x = 0;
            globeGroup.position.y = 0;
        }
    };
    updatePosition();

    // 8. MAIN ANIMATION LOOP
    const animate = () => {
        requestAnimationFrame(animate);
        
        // Constant, subtle rotation
        globe.rotation.y += 0.001;
        
        // Required for damping effect
        controls.update();
        
        renderer.render(scene, camera);
    };

    animate();

    // 9. WINDOW RESIZE HANDLER
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
        updatePosition();
    });

    // Store for use in other files
    window.mainGlobe = globe;
    window.mainScene = scene;
};

// Start the engine
initGlobe();