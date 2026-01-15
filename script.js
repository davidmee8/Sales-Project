document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const loginContainer = document.getElementById('loginContainer');
    const loginForm = document.getElementById('loginForm');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const errorMessage = document.getElementById('errorMessage');

    // Views
    const mainMenu = document.getElementById('mainMenu');
    const dashboardView = document.getElementById('dashboardView');
    const newProjectWizard = document.getElementById('newProjectWizard');
    const editorView = document.getElementById('editorView');

    // Main Menu Elements
    const menuNewProject = document.getElementById('menuNewProject');
    const menuLastProject = document.getElementById('menuLastProject');
    const menuAllProjects = document.getElementById('menuAllProjects');
    const lastProjectName = document.getElementById('lastProjectName');

    // Wizard Elements
    const newProjectForm = document.getElementById('newProjectForm');
    const projectNameInput = document.getElementById('projectName');
    const clientNameInput = document.getElementById('clientName');
    const uploadZone = document.getElementById('uploadZone');
    const floorplanInput = document.getElementById('floorplanInput');
    const uploadText = document.getElementById('uploadText');
    const cancelWizardBtn = document.getElementById('cancelWizardBtn');
    const createProjectBtnSubmit = document.getElementById('createProjectBtnSubmit');

    // Dashboard Elements
    const manageUsersBtn = document.getElementById('manageUsersBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const backToMenuBtn = document.getElementById('backToMenuBtn');
    const createProjectBtn = document.getElementById('createProjectBtn');

    // Editor Elements
    const editorProjectName = document.getElementById('editorProjectName');
    const editorClientName = document.getElementById('editorClientName');
    const floorSelector = document.getElementById('floorSelector');
    const drawRoomBtn = document.getElementById('drawRoomBtn');
    const roomList = document.getElementById('roomList');

    const backToMenuFromEditorBtn = document.getElementById('backToMenuFromEditorBtn');

    // Map / Viewport Elements (New)
    const mapViewport = document.getElementById('mapViewport');
    const mapContent = document.getElementById('mapContent');
    const editorFloorImage = document.getElementById('editorFloorImage');
    const editorOverlay = document.getElementById('editorOverlay');
    const zoomInBtn = document.getElementById('zoomInBtn');
    const zoomOutBtn = document.getElementById('zoomOutBtn');


    // Admin Panel Elements
    const adminPanel = document.getElementById('adminPanel');
    const closeAdminPanelBtn = document.getElementById('closeAdminPanel');
    const userListContainer = document.getElementById('userList');
    const addUserForm = document.getElementById('addUserForm');
    const changeAdminPassForm = document.getElementById('changeAdminPassForm');
    const globalAdminBtn = document.getElementById('globalAdminBtn');

    // Device Picker Modal

    // Device Picker Modal
    const devicePickerModal = document.getElementById('devicePickerModal');
    const closeDevicePicker = document.getElementById('closeDevicePicker');
    const devicePickerBody = document.getElementById('devicePickerBody');
    let activeRoomIdForAdd = null;

    // Rotation Buttons
    const rotateLeftBtn = document.getElementById('rotateLeftBtn');
    const rotateRightBtn = document.getElementById('rotateRightBtn');

    // State
    const USERS_KEY = 'sales_users_v1';
    let users = JSON.parse(localStorage.getItem(USERS_KEY)) || [
        { username: 'admin', password: '1234', role: 'admin' },
        { username: 'sales', password: '1111', role: 'user' }
    ];
    let currentUser = null;

    // Mock Projects
    const PROJECTS = [
        {
            id: 1,
            name: 'Q4 Sales Campaign',
            client: 'Corporate',
            floors: [
                { id: 'f1', name: 'Floor 1', imageUrl: '', rooms: [] }
            ]
        }
    ];

    let activeProject = null;
    let activeFloor = null;

    // Drawing State
    let isDrawing = false;
    let currentPolyPoints = [];

    // Transform State (Zoom/Pan/Rotate)
    let state = {
        scale: 1,
        panning: false,
        pointX: 0,
        pointY: 0,
        startX: 0,
        startY: 0,
        startX: 0,
        startY: 0,
        rotation: 0,
        draggingDevice: null, // { id, startX, startY, initialDevX, initialDevY }
        dragOffset: { x: 0, y: 0 }
    };

    // Device Catalog Data
    // Device Catalog Data (Static, High-Quality)
    const DEVICE_CATALOG = [
        {
            category: "Lighting",
            items: [
                { type: "switch", name: "Smart Switch", icon: "🔳" },
                { type: "dimmer", name: "Dimmer", icon: "◐" },
                { type: "spot", name: "Spot Light", icon: "◉" },
                { type: "led", name: "LED Strip", icon: "〰️" }
            ]
        },
        {
            category: "Power",
            items: [
                { type: "socket", name: "Socket", icon: "🔌" },
                { type: "plug", name: "Smart Plug", icon: "🔋" }
            ]
        },
        {
            category: "Sensors",
            items: [
                { type: "motion", name: "Motion Sensor", icon: "👀" },
                { type: "smoke", name: "Smoke Detector", icon: "🔥" },
                { type: "door", name: "Door/Window", icon: "🚪" }
            ]
        },
        {
            category: "Audio/Video",
            items: [
                { type: "speaker", name: "Ceiling Speaker", icon: "🔊" },
                { type: "keypad", name: "Keypad", icon: "kb" },
                { type: "tv", name: "TV", icon: "📺" }
            ]
        },
        {
            category: "Network",
            items: [
                { type: "data", name: "Data Point", icon: "🌐" },
                { type: "wifi", name: "Wi-Fi AP", icon: "📡" },
                { type: "camera", name: "Camera", icon: "📷" }
            ]
        }
    ];


    // Helper: Save users
    function saveUsers() {
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }
    saveUsers();

    // --- Event Listeners ---

    // Auth
    loginForm.addEventListener('submit', handleLogin);
    logoutBtn.addEventListener('click', handleLogout);

    // Main Menu Interactions
    menuNewProject.addEventListener('click', () => {
        navigateToWizard();
    });

    menuLastProject.addEventListener('click', () => {
        if (PROJECTS.length > 0) {
            openEditor(PROJECTS[0]);
        }
    });

    menuAllProjects.addEventListener('click', () => {
        navigateToDashboard();
    });

    // Wizard Interactions
    cancelWizardBtn.addEventListener('click', () => {
        navigateToMenu(true);
        resetWizard();
    });

    uploadZone.addEventListener('click', () => floorplanInput.click());

    uploadZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadZone.style.background = 'rgba(212, 175, 55, 0.2)'; // Gold tint
    });

    uploadZone.addEventListener('dragleave', (e) => {
        e.preventDefault();
        uploadZone.style.background = '';
    });

    uploadZone.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadZone.style.background = '';
        if (e.dataTransfer.files.length) {
            floorplanInput.files = e.dataTransfer.files;
            handleFileSelect(e.dataTransfer.files);
        }
    });

    floorplanInput.addEventListener('change', () => {
        if (floorplanInput.files.length) {
            handleFileSelect(floorplanInput.files);
        }
    });

    newProjectForm.addEventListener('submit', handleCreateProject);

    // Dashboard Interactions
    backToMenuBtn.addEventListener('click', () => {
        navigateToMenu();
    });

    // Editor Interactions
    backToMenuFromEditorBtn.addEventListener('click', () => {
        navigateToMenu();
    });

    floorSelector.addEventListener('change', (e) => {
        const floorId = e.target.value;
        setActiveFloor(floorId);
    });

    drawRoomBtn.addEventListener('click', toggleDrawingMode);

    // Zoom/Pan/Rotate Interactions
    zoomInBtn.addEventListener('click', () => zoom(1.2));
    zoomOutBtn.addEventListener('click', () => zoom(1 / 1.2));
    rotateLeftBtn.addEventListener('click', () => rotate(-90));
    rotateRightBtn.addEventListener('click', () => rotate(90));

    // Tab Switching
    tabRoomsBtn.addEventListener('click', () => switchTab('rooms'));
    tabCatalogBtn.addEventListener('click', () => switchTab('catalog'));

    // Catalog Drag Start (Delegation)
    deviceCatalog.addEventListener('dragstart', handleCatalogDragStart);

    // Map Drop Targets
    mapContent.addEventListener('dragover', handleMapDragOver);
    mapContent.addEventListener('drop', handleMapDrop);

    mapViewport.addEventListener('mousedown', startPan);
    window.addEventListener('mousemove', pan);
    window.addEventListener('mouseup', endPan);

    // Interaction for Drawing (Click on Overlay)
    // Note: We need to handle this carefully because Overlay is inside mapContent
    // But mapContent has events captured by mapViewport for panning if drawing is off.

    editorOverlay.addEventListener('click', handleOverlayClick);


    // Admin Interactions
    // Admin Interactions
    if (globalAdminBtn) globalAdminBtn.addEventListener('click', () => toggleAdminPanel(true));
    // manageUsersBtn legacy support if needed, but we used global now

    closeAdminPanelBtn.addEventListener('click', () => toggleAdminPanel(false));
    closeAdminPanelBtn.addEventListener('click', () => toggleAdminPanel(false));
    createProjectBtn.addEventListener('click', () => {
        navigateToWizard();
    });

    addUserForm.addEventListener('submit', handleAddUser);
    changeAdminPassForm.addEventListener('submit', handleChangeAdminPass);

    // --- Logic Functions ---

    function handleLogin(e) {
        e.preventDefault();
        const username = usernameInput.value.trim();
        const password = passwordInput.value.trim();

        const user = users.find(u => u.username === username && u.password === password);

        if (user) {
            currentUser = user;
            handleLoginSuccess();
        } else {
            handleLoginFailure();
        }
    }

    function handleLoginSuccess() {
        errorMessage.textContent = '';
        errorMessage.style.opacity = '0';
        loginContainer.style.opacity = '0';
        setTimeout(() => {
            loginContainer.classList.add('hidden');
            updateMainMenuDynamicContent();
            navigateToMenu();
            updateRoleBasedUI();
        }, 300);
    }

    function handleLoginFailure() {
        errorMessage.textContent = 'Invalid credentials, please try again';
        errorMessage.style.opacity = '1';
        loginForm.style.transform = 'translateX(10px)';
        setTimeout(() => {
            loginForm.style.transform = 'translateX(-10px)';
            setTimeout(() => {
                loginForm.style.transform = 'translateX(0)';
            }, 100);
        }, 100);
    }

    function updateMainMenuDynamicContent() {
        if (PROJECTS.length > 0) {
            lastProjectName.textContent = PROJECTS[0].name;
            menuLastProject.style.opacity = '1';
            menuLastProject.style.pointerEvents = 'auto';
        } else {
            lastProjectName.textContent = "No recent projects";
            menuLastProject.style.opacity = '0.5';
            menuLastProject.style.pointerEvents = 'none';
        }
    }

    function handleLogout() {
        currentUser = null;
        dashboardView.classList.add('hidden');
        mainMenu.classList.add('hidden');
        newProjectWizard.classList.add('hidden');
        editorView.classList.add('hidden');
        loginContainer.classList.remove('hidden');
        loginContainer.style.opacity = '1';

        toggleAdminPanel(false);
        usernameInput.value = '';
        passwordInput.value = '';
    }

    // Navigation
    function navigateToMenu(fromWizard = false) {
        dashboardView.classList.add('hidden');
        newProjectWizard.classList.add('hidden');
        editorView.classList.add('hidden');
        mainMenu.classList.remove('hidden');
        updateMainMenuDynamicContent();
    }

    function navigateToDashboard() {
        mainMenu.classList.add('hidden');
        dashboardView.classList.remove('hidden');
    }

    function navigateToWizard() {
        mainMenu.classList.add('hidden');
        dashboardView.classList.add('hidden');
        newProjectWizard.classList.remove('hidden');
    }

    function openEditor(project) {
        activeProject = project;

        // Force Hide Wizard and Show Editor directly via Style
        newProjectWizard.style.display = 'none';
        editorView.style.display = 'grid'; // Ensure grid layout is applied
        mainMenu.classList.add('hidden');
        dashboardView.classList.add('hidden');
        editorView.classList.remove('hidden');

        editorProjectName.textContent = project.name;
        editorClientName.textContent = project.client;

        // Setup Floor Selector
        floorSelector.innerHTML = '';
        project.floors.forEach(floor => {
            const option = document.createElement('option');
            option.value = floor.id;
            option.textContent = floor.name;
            floorSelector.appendChild(option);
        });

        if (project.floors.length > 0) {
            setActiveFloor(project.floors[0].id);
        }
    }

    function setActiveFloor(floorId) {
        if (!activeProject) return;
        activeFloor = activeProject.floors.find(f => f.id == floorId);

        if (activeFloor) {
            editorFloorImage.src = activeFloor.imageUrl;

            // Wait for image load to fit to screen
            editorFloorImage.onload = () => {
                fitToScreen();
            };
            // Fallback if cached
            if (editorFloorImage.complete) {
                fitToScreen();
            }

            renderOverlay();
            renderRoomList();

            // Allow time for DOM to settle then fit again
            setTimeout(fitToScreen, 100);
        }
    }


    // --- Transform Logic (Zoom/Pan) ---
    function fitToScreen() {
        if (!editorFloorImage.width || !editorFloorImage.height) return;

        const viewportW = mapViewport.clientWidth;
        const viewportH = mapViewport.clientHeight;
        const imgW = editorFloorImage.width;
        const imgH = editorFloorImage.height;

        // Calculate scale to fit
        const scaleW = (viewportW * 0.9) / imgW; // 90% margin
        const scaleH = (viewportH * 0.9) / imgH;
        state.scale = Math.min(scaleW, scaleH);

        // Center it (Reset pan)
        state.pointX = 0;
        state.pointY = 0;

        updateTransform();
    }

    function zoom(factor) {
        state.scale *= factor;
        updateTransform();
    }

    function updateTransform() {
        // Translate(-50%, -50%) centers it.
        // We add pan (pointX, pointY).
        // Then scale. 
        // Then rotate.
        mapContent.style.transform = `
            translate(-50%, -50%) 
            translate(${state.pointX}px, ${state.pointY}px) 
            scale(${state.scale})
            rotate(${state.rotation}deg)
        `;
    }

    function rotate(deg) {
        state.rotation += deg;
        updateTransform();
    }

    function startPan(e) {
        if (isDrawing) return; // Don't pan if drawing logic handles click
        e.preventDefault();
        state.panning = true;
        state.startX = e.clientX - state.pointX;
        state.startY = e.clientY - state.pointY;
        mapViewport.style.cursor = 'grabbing';
    }

    function pan(e) {
        if (state.draggingDevice) {
            e.preventDefault();
            const dev = activeFloor.devices.find(d => d.id === state.draggingDevice);
            if (dev) {
                const rect = mapContent.getBoundingClientRect();
                const mouseMapX = (e.clientX - rect.left) / state.scale;
                const mouseMapY = (e.clientY - rect.top) / state.scale;

                dev.x = mouseMapX - state.dragOffset.x;
                dev.y = mouseMapY - state.dragOffset.y;

                // Re-check room assignment while dragging? Or just on drop? 
                // Let's just update visual for now.
                renderDevices();
            }
            return;
        }

        if (!state.panning) return;
        e.preventDefault();
        state.pointX = e.clientX - state.startX;
        state.pointY = e.clientY - state.startY;
        updateTransform();
    }

    function endPan(e) {
        if (state.draggingDevice) {
            // Check Final Drop Room Assignment
            const dev = activeFloor.devices.find(d => d.id === state.draggingDevice);
            if (dev) {
                let assignedRoomId = null;
                if (activeFloor.rooms) {
                    for (const room of activeFloor.rooms) {
                        if (isPointInPolygon({ x: dev.x, y: dev.y }, room.points)) {
                            assignedRoomId = room.id;
                            break;
                        }
                    }
                }
                dev.roomId = assignedRoomId;
                renderRoomList(); // Update sidebar if room changed
            }

            state.draggingDevice = null;
            renderDevices(); // clear dragging class
            return;
        }

        state.panning = false;
        mapViewport.style.cursor = isDrawing ? 'crosshair' : 'grab';
    }


    // Wizard Logic -> Create Project
    function handleFileSelect(files) {
        if (files.length === 1) {
            uploadText.textContent = `Selected: ${files[0].name}`;
        } else if (files.length > 1) {
            uploadText.textContent = `Selected: ${files.length} files`;
        }
    }

    async function handleCreateProject(e) {
        e.preventDefault();
        const name = projectNameInput.value.trim();
        const client = clientNameInput.value.trim();
        const floors = [];

        if (floorplanInput.files.length) {
            createProjectBtnSubmit.textContent = "Processing...";
            createProjectBtnSubmit.disabled = true;

            try {
                // Process all selected files
                for (const file of Array.from(floorplanInput.files)) {
                    if (file.type === 'application/pdf') {
                        const arrayBuffer = await file.arrayBuffer();
                        const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;

                        for (let i = 1; i <= pdf.numPages; i++) {
                            const page = await pdf.getPage(i);
                            const scale = 1.5;
                            const viewport = page.getViewport({ scale });

                            const canvas = document.createElement('canvas');
                            const context = canvas.getContext('2d');
                            canvas.height = viewport.height;
                            canvas.width = viewport.width;

                            await page.render({ canvasContext: context, viewport: viewport }).promise;

                            floors.push({
                                id: Date.now() + Math.random(),
                                name: `Floor ${floors.length + 1} (PDF)`,
                                imageUrl: canvas.toDataURL('image/png'),
                                rooms: []
                            });
                        }
                    } else if (file.type.startsWith('image/')) {
                        floors.push({
                            id: Date.now() + Math.random(),
                            name: file.name.split('.')[0] || `Floor ${floors.length + 1}`,
                            imageUrl: URL.createObjectURL(file),
                            rooms: [],
                            devices: []
                        });
                    }
                }
            } catch (err) {
                console.error("Conversion Error:", err);
                alert("Failed to process file(s).");
            } finally {
                createProjectBtnSubmit.textContent = "Create Project";
                createProjectBtnSubmit.disabled = false;
            }
        } else {
            // No file selected
            floors.push({
                id: Date.now(),
                name: 'Floor 1',
                imageUrl: '',
                rooms: [],
                devices: []
            });
        }

        const newProject = {
            id: Date.now(),
            name: name,
            client: client,
            floors: floors
        };

        PROJECTS.unshift(newProject);
        resetWizard();
        openEditor(newProject);
    }

    function resetWizard() {
        newProjectForm.reset();
        uploadText.textContent = 'Click or Drag Floorplan (Image or PDF)';
    }


    // --- Drawing Tool Logic ---

    const saveRoomBtn = document.getElementById('saveRoomBtn');
    saveRoomBtn.addEventListener('click', finishRoom);

    function toggleDrawingMode() {
        isDrawing = !isDrawing;
        if (isDrawing) {
            drawRoomBtn.classList.add('active');
            editorOverlay.classList.add('drawing-active');
            mapViewport.style.cursor = 'crosshair';
            currentPolyPoints = [];
            saveRoomBtn.style.display = 'flex'; // Show Save Button
        } else {
            drawRoomBtn.classList.remove('active');
            editorOverlay.classList.remove('drawing-active');
            mapViewport.style.cursor = 'grab';
            currentPolyPoints = [];
            saveRoomBtn.style.display = 'none'; // Hide Save Button
            renderOverlay();
        }
    }

    function handleOverlayClick(e) {
        if (!isDrawing || !activeFloor) return;

        // This click is on the OVERLAY (which is scaled).
        // e.offsetX / e.offsetY gives coord relative to target node (the SVG)
        // Since SVG matches Image size perfectly inside the wrapper, offsetX/Y are correct "Map Space" coords.

        const x = e.offsetX;
        const y = e.offsetY;

        // Check closing
        if (currentPolyPoints.length > 2) {
            const start = currentPolyPoints[0];
            const dist = Math.sqrt(Math.pow(x - start.x, 2) + Math.pow(y - start.y, 2));
            if (dist < 20) {
                finishRoom();
                return;
            }
        }

        currentPolyPoints.push({ x, y });
        renderOverlay();
    }

    function finishRoom() {
        if (currentPolyPoints.length < 3) {
            alert("A room must have at least 3 points.");
            return;
        }

        // Small delay to allow render to finish
        setTimeout(() => {
            const roomName = prompt("Enter Room Name:", "New Room");
            if (roomName && roomName.trim() !== "") {
                // Calculate Centroid
                let totalX = 0, totalY = 0;
                currentPolyPoints.forEach(p => {
                    totalX += p.x;
                    totalY += p.y;
                });
                const centerX = totalX / currentPolyPoints.length;
                const centerY = totalY / currentPolyPoints.length;

                const newRoom = {
                    id: Date.now(),
                    name: roomName.trim(),
                    points: [...currentPolyPoints],
                    centroid: { x: centerX, y: centerY }
                };
                activeFloor.rooms.push(newRoom);
                renderRoomList();

                // Reset Logic: Turn off drawing mode and clear points
                toggleDrawingMode();
                renderOverlay();
            } else {
                // User cancelled or empty name, just keep drawing or cancel?
                // Let's assume they want to cancel saving this specific shape if no name
            }
        }, 50);
    }

    function renderOverlay() {
        editorOverlay.innerHTML = '';

        // Existing
        if (activeFloor && activeFloor.rooms) {
            activeFloor.rooms.forEach(room => {
                const pointsStr = room.points.map(p => `${p.x},${p.y}`).join(' ');
                const polygon = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
                polygon.setAttribute("points", pointsStr);
                polygon.setAttribute("class", "room-poly");

                const title = document.createElementNS("http://www.w3.org/2000/svg", "title");
                title.textContent = room.name;
                polygon.appendChild(title);

                editorOverlay.appendChild(polygon);

                // Render Label
                if (room.centroid) {
                    const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
                    text.setAttribute("x", room.centroid.x);
                    text.setAttribute("y", room.centroid.y);
                    text.setAttribute("class", "room-label");
                    text.textContent = room.name;
                    editorOverlay.appendChild(text);
                }
            });
        }

        renderDevices(); // Call device renderer

        // Current Drawing
        if (isDrawing && currentPolyPoints.length > 0) {
            const pointsStr = currentPolyPoints.map(p => `${p.x},${p.y}`).join(' ');
            const polyline = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
            polyline.setAttribute("points", pointsStr);
            polyline.setAttribute("class", "temp-poly");
            editorOverlay.appendChild(polyline);

            currentPolyPoints.forEach((p, index) => {
                const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
                circle.setAttribute("cx", p.x);
                circle.setAttribute("cy", p.y);
                circle.setAttribute("class", "poly-node");

                if (index === 0 && currentPolyPoints.length > 2) {
                    circle.setAttribute("r", 6);
                    circle.style.fill = "#D4AF37";
                }

                editorOverlay.appendChild(circle);
            });
        }
    }

    // --- Sidebar Drag & Drop Logic ---
    let draggedItemIndex = null;

    function renderRoomList() {
        roomList.innerHTML = '';
        if (activeFloor && activeFloor.rooms) {
            activeFloor.rooms.forEach((room, index) => {
                const div = document.createElement('div');
                div.className = "room-item";
                div.draggable = true;
                div.dataset.index = index;
                div.textContent = room.name;

                // Drag Events
                div.addEventListener('dragstart', handleDragStart);
                div.addEventListener('dragover', handleDragOver);
                div.addEventListener('drop', handleDrop);
                div.addEventListener('dragend', handleDragEnd);

                roomList.appendChild(div);
            });
        }
    }

    function handleDragStart(e) {
        draggedItemIndex = +this.dataset.index;
        this.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
    }

    function handleDragOver(e) {
        e.preventDefault(); // Necessary for drop to work
        e.dataTransfer.dropEffect = 'move';
        return false;
    }

    function handleDrop(e) {
        e.stopPropagation();
        const targetIndex = +this.dataset.index;

        if (draggedItemIndex !== null && draggedItemIndex !== targetIndex) {
            // Reorder Array
            const movedRoom = activeFloor.rooms.splice(draggedItemIndex, 1)[0];
            activeFloor.rooms.splice(targetIndex, 0, movedRoom);

            // Re-render
            renderRoomList();
            renderOverlay(); // Visual stack order changes too
        }
        return false;
    }

    function handleDragEnd(e) {
        this.classList.remove('dragging');
        draggedItemIndex = null;
    }


    // Admin Logic 
    function handleAddUser(e) {
        e.preventDefault();
        const newUsername = document.getElementById('newUsername').value.trim();
        const newPassword = document.getElementById('newPassword').value.trim();
        const newRole = document.getElementById('newRole').value;

        if (users.find(u => u.username === newUsername)) {
            alert('User already exists!');
            return;
        }

        users.push({ username: newUsername, password: newPassword, role: newRole });
        saveUsers();
        renderUserList();
        addUserForm.reset();
    }

    function handleChangeAdminPass(e) {
        e.preventDefault();
        const newPass = document.getElementById('newAdminPass').value.trim();
        const adminIndex = users.findIndex(u => u.username === 'admin');
        if (adminIndex !== -1) {
            users[adminIndex].password = newPass;
            saveUsers();
            alert('Admin password updated successfully!');
            changeAdminPassForm.reset();
        }
    }

    function toggleAdminPanel(show) {
        if (show) {
            renderUserList();
            adminPanel.classList.remove('hidden');
        } else {
            adminPanel.classList.add('hidden');
        }
    }

    function renderUserList() {
        userListContainer.innerHTML = '';
        users.forEach(user => {
            const div = document.createElement('div');
            div.className = 'user-item';

            const info = document.createElement('div');
            info.className = 'user-info';
            info.innerHTML = `<strong>${user.username}</strong> <span class="user-role-badge ${user.role}">${user.role}</span>`;

            div.appendChild(info);

            if (user.username !== 'admin' && user.username !== currentUser.username) {
                const btn = document.createElement('button');
                btn.className = 'delete-user-btn';
                btn.innerHTML = '&times;';
                btn.onclick = () => removeUser(user.username);
                div.appendChild(btn);
            }

            userListContainer.appendChild(div);
        });
    }

    // --- Helper: Point in Polygon (Ray Casting) ---
    function isPointInPolygon(point, vs) {
        // point = {x, y}
        // vs = array of {x, y}
        let x = point.x, y = point.y;
        let inside = false;
        for (let i = 0, j = vs.length - 1; i < vs.length; j = i++) {
            let xi = vs[i].x, yi = vs[i].y;
            let xj = vs[j].x, yj = vs[j].y;

            let intersect = ((yi > y) != (yj > y))
                && (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
            if (intersect) inside = !inside;
        }
        return inside;
    }

    // --- Device Drag & Drop Logic ---
    // switchTab removed
    // renderMakeCatalog removed as it's now handled by modal

    function renderMakeCatalog() {
        if (deviceCatalog.children.length > 0) return; // Only render once

        // Add Custom Device Button
        const customBtn = document.createElement('button');
        customBtn.className = 'add-custom-btn';
        customBtn.textContent = '➕ Add Custom Item';
        customBtn.onclick = handleAddCustomDevice;
        deviceCatalog.appendChild(customBtn);

        DEVICE_CATALOG.forEach(cat => {
            const catDiv = document.createElement('div');
            catDiv.className = 'catalog-category';
            const h4 = document.createElement('h4');
            h4.textContent = cat.category;
            catDiv.appendChild(h4);


            const grid = document.createElement('div');
            grid.className = 'catalog-grid';

            cat.items.forEach(item => {
                const itemDiv = document.createElement('div');
                itemDiv.className = 'catalog-item';
                itemDiv.draggable = true;
                itemDiv.dataset.type = item.type;
                itemDiv.dataset.icon = item.icon;

                itemDiv.innerHTML = `
                    <span class="catalog-icon">${item.icon}</span>
                    <span class="catalog-name">${item.name}</span>
                `;
                grid.appendChild(itemDiv);
            });

            catDiv.appendChild(grid);
            deviceCatalog.appendChild(catDiv);
        });
    }

    function handleCatalogDragStart(e) {
        const item = e.target.closest('.catalog-item');
        if (!item) return;

        e.dataTransfer.setData('type', item.dataset.type);
        e.dataTransfer.setData('icon', item.dataset.icon);
        e.dataTransfer.effectAllowed = 'copy';
    }

    function handleMapDragOver(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
    }

    function handleMapDrop(e) {
        e.preventDefault();
        if (!activeFloor) return;

        const type = e.dataTransfer.getData('type');
        const icon = e.dataTransfer.getData('icon');

        if (!type || !icon) return; // Not a catalog item

        // Calculate Drop Position relative to the Map Image
        const rect = mapContent.getBoundingClientRect();

        // Position relative to the CURRENT visual box
        const relativeX = e.clientX - rect.left;
        const relativeY = e.clientY - rect.top;

        // Scale it back to original resolution
        // The rect size includes the scale factor.
        const x = relativeX / state.scale;
        const y = relativeY / state.scale;

        // Ensure array exists
        if (!activeFloor.devices) activeFloor.devices = [];

        // Check which room this is in (Smart Drop)
        let assignedRoomId = null;
        if (activeFloor.rooms) {
            for (const room of activeFloor.rooms) {
                if (isPointInPolygon({ x, y }, room.points)) {
                    assignedRoomId = room.id;
                    console.log(`Debug: Dropped in Room '${room.name}' (ID: ${room.id})`);
                    break;
                }
            }
        } else {
            console.log('Debug: No rooms defined for check.');
        }

        activeFloor.devices.push({
            id: Date.now(),
            type,
            icon,
            x,
            y,
            roomId: assignedRoomId
        });

        renderDevices();
        renderRoomList(); // Sync sidebar immediately
        console.log('Debug: Device added and sidebar synced.');
    }

    // --- Custom Device Generator ---
    function handleAddCustomDevice() {
        const name = prompt("Enter device name (e.g., 'Kitchen Spot'):");
        if (!name || !name.trim()) return;

        const icon = getIconForName(name);
        const type = name.toLowerCase().replace(/\s+/g, '_');

        // Add to a "Custom" category or create it
        let customCat = DEVICE_CATALOG.find(c => c.category === "Custom");
        if (!customCat) {
            customCat = { category: "Custom", items: [] };
            DEVICE_CATALOG.push(customCat);
        }

        customCat.items.push({ type, name, icon });

        // Re-render
        deviceCatalog.innerHTML = '';
        renderMakeCatalog();
    }

    function getIconForName(name) {
        const lower = name.toLowerCase();
        if (lower.match(/light|led|spot|lamp/)) return '💡';
        if (lower.match(/switch|dimmer|button/)) return '🔘';
        if (lower.match(/socket|power|plug/)) return '🔌';
        if (lower.match(/camera|cctv/)) return '📷';
        if (lower.match(/motion|sensor|detector/)) return '🚨';
        if (lower.match(/speaker|audio|sound/)) return '🔊';
        if (lower.match(/net|wifi|data/)) return '📡';
        if (lower.match(/tv|screen|monitor/)) return '📺';
        return '📦';
    }

    function handleDeviceMouseDown(e, devId) {
        e.stopPropagation(); // CRITICAL: Prevent map pan
        if (isDrawing) return;

        const dev = activeFloor.devices.find(d => d.id === devId);
        if (!dev) return;

        state.draggingDevice = devId; // Start Drag

        // Calculate offset relative to the device's anchor
        const rect = mapContent.getBoundingClientRect();
        const mouseMapX = (e.clientX - rect.left) / state.scale;
        const mouseMapY = (e.clientY - rect.top) / state.scale;

        state.dragOffset = {
            x: mouseMapX - dev.x,
            y: mouseMapY - dev.y
        };

        renderDevices(); // Update visual state
    }

    function getRoomName(id) {
        const r = activeFloor.rooms.find(rm => rm.id === id);
        return r ? r.name : 'Unknown';
    }

    function renderDevices() {
        // Remove existing device icons
        const existing = mapContent.querySelectorAll('.device-icon');
        existing.forEach(el => el.remove());

        if (activeFloor && activeFloor.devices) {
            activeFloor.devices.forEach(dev => {
                const div = document.createElement('div');
                div.className = `device-icon ${state.draggingDevice === dev.id ? 'dragging' : ''}`;
                div.textContent = dev.icon;
                div.style.left = `${dev.x}px`;
                div.style.top = `${dev.y}px`;
                div.title = dev.type + (dev.roomId ? ` (Room: ${getRoomName(dev.roomId)})` : ' (Unassigned)');

                // Attach Handler
                div.addEventListener('mousedown', (e) => handleDeviceMouseDown(e, dev.id));

                mapContent.appendChild(div);
            });
        }
    }

    function removeUser(username) {
        if (!confirm(`Are you sure you want to remove user "${username}"?`)) return;
        users = users.filter(u => u.username !== username);
        saveUsers();
        renderUserList();
    }
});
