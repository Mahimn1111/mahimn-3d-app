/**
 * ROUTES.JS - THE FLIGHT PATH ENGINE
 * Responsibility: Calculating spherical coordinates, drawing Bezier arcs,
 * and animating "flight" particles across the 3D globe.
 */

const flightData = [
    { from: "India", lat: 20.59, lon: 78.96, to: "UK", tLat: 55.37, tLon: -3.43 },
    { from: "India", lat: 20.59, lon: 78.96, to: "USA", tLat: 37.09, tLon: -95.71 },
    { from: "India", lat: 20.59, lon: 78.96, to: "Canada", tLat: 56.13, tLon: -106.34 },
    { from: "India", lat: 20.59, lon: 78.96, to: "Australia", tLat: -25.27, tLon: 133.77 },
    { from: "India", lat: 20.59, lon: 78.96, to: "Schengen", tLat: 48.85, tLon: 2.35 }
];

const particles = [];

// Helper: Convert Lat/Lon to 3D Vector
function latLonToVector3(lat, lon, radius) {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lon + 180) * (Math.PI / 180);
    return new THREE.Vector3(
        -radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.cos(phi),
        radius * Math.sin(phi) * Math.sin(theta)
    );
}

const initRoutes = (targetGlobe, radius) => {
    flightData.forEach(route => {
        const start = latLonToVector3(route.lat, route.lon, radius);
        const end = latLonToVector3(route.tLat, route.tLon, radius);

        // 1. Create the Arc (Bezier Curve)
        const mid = start.clone().lerp(end, 0.5);
        const distance = start.distanceTo(end);
        mid.normalize().multiplyScalar(radius + (distance * 0.4)); // Height of the arc

        const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
        
        // 2. Draw the static line (The Route)
        const points = curve.getPoints(50);
        const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
        const lineMat = new THREE.LineBasicMaterial({ 
            color: 0xe65c00, // Brand Accent Orange
            transparent: true, 
            opacity: 0.3 
        });
        const line = new THREE.Line(lineGeo, lineMat);
        targetGlobe.add(line);

        // 3. Create the moving "Flight" Particle
        const pGeo = new THREE.SphereGeometry(0.12, 8, 8);
        const pMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const particle = new THREE.Mesh(pGeo, pMat);
        
        // Custom data for animation
        particle.userData = {
            curve: curve,
            progress: Math.random(), // Start at random positions
            speed: 0.001 + Math.random() * 0.002
        };

        targetGlobe.add(particle);
        particles.push(particle);
    });
};

// Animation function called by the main loop
const animateRoutes = () => {
    particles.forEach(p => {
        p.userData.progress += p.userData.speed;
        if (p.userData.progress > 1) p.userData.progress = 0;
        
        const pos = p.userData.curve.getPointAt(p.userData.progress);
        p.position.copy(pos);
    });
};

// Wait for Globe to be ready, then inject routes
const checkGlobe = setInterval(() => {
    if (window.mainGlobe) {
        initRoutes(window.mainGlobe, 10);
        clearInterval(checkGlobe);
    }
}, 100);

// Export to window so globe.js loop can run it
window.animateParticles = animateRoutes;