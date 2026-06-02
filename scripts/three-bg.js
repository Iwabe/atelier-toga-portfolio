document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('hero-canvas');
    if (!canvas) return;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 12;

    const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Objects Group
    const objectsGroup = new THREE.Group();
    scene.add(objectsGroup);
    
    const objects = [];

    // Mobile detection for responsive positioning
    const isMobile = window.innerWidth < 768;
    const offX = isMobile ? 5 : 12;
    const offY = isMobile ? 6 : 7;

    // Particles Materials
    const pinkParticles = new THREE.PointsMaterial({
        color: 0xec4899,
        size: 0.05,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending
    });

    const blueParticles = new THREE.PointsMaterial({
        color: 0x3b82f6,
        size: 0.05,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending
    });

    const purpleParticles = new THREE.PointsMaterial({
        color: 0xa855f7, // Violet plus vif et distinct
        size: 0.05,
        transparent: true,
        opacity: 1.0,
        blending: THREE.NormalBlending // Évite que ça devienne blanc en s'additionnant
    });

    const whiteParticles = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.03,
        transparent: true,
        opacity: 0.5,
        blending: THREE.AdditiveBlending
    });

    // 1. Torus (Cloud of particles)
    const torusGeo = new THREE.TorusGeometry(isMobile ? 1.2 : 2.0, isMobile ? 0.3 : 0.5, 64, 128);
    const torus = new THREE.Points(torusGeo, whiteParticles);
    torus.position.set(offX, -offY + 1, -2);
    objectsGroup.add(torus);
    objects.push({ mesh: torus, rotX: 0.001, rotY: 0.002, baseX: offX, baseY: -offY + 1, floatOffset: 0 });

    // 2. Icosahedron (Crystal points)
    const crystalGeo = new THREE.IcosahedronGeometry(isMobile ? 1.0 : 1.8, 12); 
    const crystal = new THREE.Points(crystalGeo, pinkParticles);
    crystal.position.set(-offX - 1, offY, -4);
    objectsGroup.add(crystal);
    objects.push({ mesh: crystal, rotX: 0.002, rotY: 0.001, baseX: -offX - 1, baseY: offY, floatOffset: Math.PI / 2 });

    // 3. Sphere (Stardust ball)
    const sphereGeo = new THREE.SphereGeometry(isMobile ? 1.2 : 2.0, 90, 90);
    const sphere = new THREE.Points(sphereGeo, blueParticles);
    sphere.position.set(-offX + 1, -offY - 1, -3);
    objectsGroup.add(sphere);
    objects.push({ mesh: sphere, rotX: 0.0005, rotY: 0.0005, baseX: -offX + 1, baseY: -offY - 1, floatOffset: Math.PI });

    // 4. Cylinder (Pillar of light points)
    const cylinderGeo = new THREE.CylinderGeometry(isMobile ? 0.5 : 1.0, isMobile ? 0.5 : 1.0, isMobile ? 2 : 3.5, 80, 40);
    const cylinder = new THREE.Points(cylinderGeo, whiteParticles);
    cylinder.position.set(offX + 1, offY - 1, -6);
    objectsGroup.add(cylinder);
    objects.push({ mesh: cylinder, rotX: 0.0015, rotY: 0.0025, baseX: offX + 1, baseY: offY - 1, floatOffset: Math.PI * 1.5 });

    // 5. Formes Violettes (Boules avec "mini poils")
    const hairRadius = isMobile ? 0.8 : 1.5;
    const hairBaseGeo = new THREE.SphereGeometry(hairRadius, 32, 32);
    const hairLength = 0.4;
    const hairPositions = [];
    const posAttribute = hairBaseGeo.attributes.position;
    const normAttribute = hairBaseGeo.attributes.normal;

    for (let i = 0; i < posAttribute.count; i++) {
        const x = posAttribute.getX(i);
        const y = posAttribute.getY(i);
        const z = posAttribute.getZ(i);

        const nx = normAttribute.getX(i);
        const ny = normAttribute.getY(i);
        const nz = normAttribute.getZ(i);

        // Départ du poil (sur la surface)
        hairPositions.push(x, y, z);
        // Fin du poil (vers l'extérieur suivant la normale)
        hairPositions.push(x + nx * hairLength, y + ny * hairLength, z + nz * hairLength);
    }

    const linesGeo = new THREE.BufferGeometry();
    linesGeo.setAttribute('position', new THREE.Float32BufferAttribute(hairPositions, 3));

    const purpleHairMaterial = new THREE.LineBasicMaterial({
        color: 0x8b5cf6, // Violet du site
        transparent: true,
        opacity: 0.6
    });

    const hairySphere1 = new THREE.LineSegments(linesGeo, purpleHairMaterial);
    hairySphere1.position.set(-offX / 2, offY + 1, -4);
    objectsGroup.add(hairySphere1);
    objects.push({ mesh: hairySphere1, rotX: 0.001, rotY: 0.003, baseX: -offX / 2, baseY: offY + 1, floatOffset: Math.PI / 4 });

    const hairySphere2 = new THREE.LineSegments(linesGeo, purpleHairMaterial);
    hairySphere2.position.set(offX / 2, -offY - 1, -4);
    objectsGroup.add(hairySphere2);
    objects.push({ mesh: hairySphere2, rotX: -0.002, rotY: -0.001, baseX: offX / 2, baseY: -offY - 1, floatOffset: Math.PI * 1.2 });

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.2); // Very soft base
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.5);
    dirLight.position.set(5, 10, 10);
    scene.add(dirLight);

    const pointLight1 = new THREE.PointLight(0xec4899, 10, 80); // Pink, high intensity
    pointLight1.position.set(-offX, offY, 2);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0x3b82f6, 10, 80); // Blue, high intensity
    pointLight2.position.set(offX, -offY, 2);
    scene.add(pointLight2);

    // Animation Loop
    const clock = new THREE.Clock();
    
    let mouseX = 0;
    let mouseY = 0;
    
    // Variables for repulsion
    const mouse3D = new THREE.Vector3();
    const rayTarget = new THREE.Vector3();
    
    // Check if device supports hover
    if (window.matchMedia("(any-hover: hover)").matches) {
        document.addEventListener('mousemove', (event) => {
            mouseX = (event.clientX / window.innerWidth) * 2 - 1;
            mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
        });
    }

    function animate() {
        requestAnimationFrame(animate);

        const time = clock.getElapsedTime();

        // Rotate and float objects smoothly
        objects.forEach(obj => {
            obj.mesh.rotation.x += obj.rotX;
            obj.mesh.rotation.y += obj.rotY;
            
            const targetX = obj.baseX;
            const targetY = obj.baseY + Math.sin(time + obj.floatOffset) * 0.5;
            
            obj.mesh.position.x += (targetX - obj.mesh.position.x) * 0.1;
            obj.mesh.position.y += (targetY - obj.mesh.position.y) * 0.1;
        });

        // Effet de parallaxe très minimaliste
        const targetRotX = mouseY * 0.02;
        const targetRotY = mouseX * 0.02;
        
        objectsGroup.rotation.x += (targetRotX - objectsGroup.rotation.x) * 0.05;
        objectsGroup.rotation.y += (targetRotY - objectsGroup.rotation.y) * 0.05;

        renderer.render(scene, camera);
    }

    animate();

    // Handle Resize
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight, false);
    });

    // Initialize CTA 3D Background
    function initCTA3D() {
        const ctaCanvas = document.getElementById('cta-canvas');
        if (!ctaCanvas) return;

        const ctaScene = new THREE.Scene();
        const contactSection = document.getElementById('contact');
        const ctaCamera = new THREE.PerspectiveCamera(75, window.innerWidth / contactSection.clientHeight, 0.1, 1000);
        ctaCamera.position.z = 10;

        const ctaRenderer = new THREE.WebGLRenderer({ canvas: ctaCanvas, alpha: true, antialias: true });
        
        const updateCtaSize = () => {
            const w = contactSection.clientWidth;
            const h = contactSection.clientHeight;
            ctaRenderer.setSize(w, h, false);
            ctaRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
            ctaCamera.aspect = w / h;
            ctaCamera.updateProjectionMatrix();
        };
        updateCtaSize();

        const ctaGroup = new THREE.Group();
        ctaScene.add(ctaGroup);
        
        const ctaObjects = [];

        // Shapes for CTA (Outside the rectangle)
        const ctaOffX = isMobile ? 12 : 28; // Pushed far enough to clear the 1200px container

        // 1. Torus (Anneau)
        const torusGeo = new THREE.TorusGeometry(isMobile ? 1.2 : 2.0, isMobile ? 0.3 : 0.5, 64, 128);
        const torus = new THREE.Points(torusGeo, whiteParticles);
        torus.position.set(-ctaOffX, 2, -2);
        ctaGroup.add(torus);
        ctaObjects.push({ mesh: torus, rotX: 0.001, rotY: 0.002, baseY: 2, floatOffset: 0 });

        // 2. Icosahedron (Crystal)
        const crystalGeo = new THREE.IcosahedronGeometry(isMobile ? 1.0 : 1.8, 12); 
        const crystal = new THREE.Points(crystalGeo, pinkParticles);
        crystal.position.set(ctaOffX, -1, -2);
        ctaGroup.add(crystal);
        ctaObjects.push({ mesh: crystal, rotX: 0.002, rotY: 0.001, baseY: -1, floatOffset: Math.PI / 2 });

        // 3. Sphere (Violette)
        const purpleSphereGeo = new THREE.SphereGeometry(isMobile ? 1.2 : 2.0, 90, 90);
        const purpleSphere = new THREE.Points(purpleSphereGeo, purpleParticles);
        purpleSphere.position.set(-ctaOffX + 2, -3, -2);
        ctaGroup.add(purpleSphere);
        ctaObjects.push({ mesh: purpleSphere, rotX: 0.001, rotY: 0.001, baseY: -3, floatOffset: Math.PI });

        function animateCTA() {
            requestAnimationFrame(animateCTA);
            const time = clock.getElapsedTime();

            ctaObjects.forEach(obj => {
                obj.mesh.rotation.x += obj.rotX;
                obj.mesh.rotation.y += obj.rotY;
                const targetY = obj.baseY + Math.sin(time + obj.floatOffset) * 0.5;
                obj.mesh.position.y += (targetY - obj.mesh.position.y) * 0.1;
            });

            // Effet de parallaxe très minimaliste partagé
            const targetRotX = mouseY * 0.02;
            const targetRotY = mouseX * 0.02;
            ctaGroup.rotation.x += (targetRotX - ctaGroup.rotation.x) * 0.05;
            ctaGroup.rotation.y += (targetRotY - ctaGroup.rotation.y) * 0.05;

            ctaRenderer.render(ctaScene, ctaCamera);
        }

        animateCTA();
        window.addEventListener('resize', updateCtaSize);
    }
    
    initCTA3D();
});
