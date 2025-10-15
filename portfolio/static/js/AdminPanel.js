
        // Current tech stack for project form
        let currentTechStack = [];

        // Variable to store the callback for the confirmation modal
        let confirmCallback = null;

        // Initialize admin panel on load
        document.addEventListener('DOMContentLoaded', function() {
            showAdminPanel(); // Directly show the admin panel
            initializeFormHandlers();
            loadData(); // Load initial sample data if not present
        });

        /**
         * Displays the admin dashboard and loads all data.
         */
        function showAdminPanel() {
            document.getElementById('adminDashboard').style.display = 'block';
            updateStats();
            loadAllData();
        }


        
        /**
         * Handles the logout action. Clears local storage and reloads the page.
         */
        function logout() {
            // No login screen to go back to, so clearing storage and reloading acts as a reset
            localStorage.removeItem('adminProjects');
            localStorage.removeItem('adminCertificates');
            localStorage.removeItem('projectComments');
            location.reload(); // Reload the page to reset the application state
        }

        /**
         * Shows the selected tab content and updates active tab button.
         * @param {string} tabName - The ID of the tab content to show.
         * @param {HTMLElement} clickedButton - The button element that was clicked.
         */
        function showTab(tabName, clickedButton) {
            // Hide all tab contents
            document.querySelectorAll('.tab-content').forEach(tab => {
                tab.classList.remove('active');
            });
            // Deactivate all tab buttons
            document.querySelectorAll('.tab-btn').forEach(btn => {
                btn.classList.remove('active');
            });
            
            // Show selected tab content
            document.getElementById(tabName).classList.add('active');
            // Activate the clicked button
            clickedButton.classList.add('active');
        }

        /**
         * Initializes event listeners for forms and file uploads.
         */
        function initializeFormHandlers() {
            // Tech stack input handler
            document.getElementById('techInput').addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    e.preventDefault(); // Prevent form submission
                    const tech = this.value.trim();
                    if (tech && !currentTechStack.includes(tech)) {
                        currentTechStack.push(tech);
                        updateTechTags();
                        this.value = '';
                    }
                }
            });

            // Project form handler
            document.getElementById('projectForm').addEventListener('submit', function(e) {
                e.preventDefault();
                addProject();
            });

            // Certificate form handler
            document.getElementById('certificateForm').addEventListener('submit', function(e) {
                e.preventDefault();
                addCertificate();
            });

            // File upload handlers
            document.getElementById('projectImages').addEventListener('change', handleImageUpload);
            document.getElementById('certFile').addEventListener('change', handleCertUpload);

            // Drag and drop for upload areas
            document.querySelectorAll('.upload-area').forEach(area => {
                area.addEventListener('dragover', (e) => {
                    e.preventDefault();
                    area.classList.add('dragover');
                });
                area.addEventListener('dragleave', (e) => {
                    area.classList.remove('dragover');
                });
                area.addEventListener('drop', (e) => {
                    e.preventDefault();
                    area.classList.remove('dragover');
                    const fileInput = area.querySelector('input[type="file"]');
                    if (fileInput) {
                        fileInput.files = e.dataTransfer.files;
                        // Manually trigger change event for the input
                        const event = new Event('change', { bubbles: true });
                        fileInput.dispatchEvent(event);
                    }
                });
            });

            // Modal button event listeners
            document.getElementById('modalConfirmBtn').addEventListener('click', () => {
                if (confirmCallback) {
                    confirmCallback(true);
                }
                hideModal();
            });

            document.getElementById('modalCancelBtn').addEventListener('click', () => {
                if (confirmCallback) {
                    confirmCallback(false);
                }
                hideModal();
            });
        }

        /**
         * Updates the display of tech stack tags.
         */
        function updateTechTags() {
            const container = document.getElementById('techTags');
            container.innerHTML = currentTechStack.map(tech => `
                <span class="tech-tag">
                    ${tech}
                    <button type="button" class="remove-tag" onclick="removeTech('${tech}')">×</button>
                </span>
            `).join('');
        }

        /**
         * Removes a technology tag from the current tech stack.
         * @param {string} tech - The technology to remove.
         */
        function removeTech(tech) {
            currentTechStack = currentTechStack.filter(t => t !== tech);
            updateTechTags();
        }

        /**
         * Handles the upload and preview of project images.
         * @param {Event} e - The change event from the file input.
         */
        function handleImageUpload(e) {
            const files = e.target.files;
            const preview = document.getElementById('imagePreview');
            preview.innerHTML = ''; // Clear previous previews
            
            if (files.length === 0) {
                return; // No files selected
            }

            for (let file of files) {
                if (file.type.startsWith('image/')) {
                    const reader = new FileReader();
                    reader.onload = function(e) {
                        const img = document.createElement('img');
                        img.src = e.target.result;
                        img.style.width = '100px';
                        img.style.height = '100px';
                        img.style.objectFit = 'cover';
                        img.style.margin = '5px';
                        img.style.borderRadius = '5px';
                        preview.appendChild(img);
                    };
                    reader.readAsDataURL(file);
                } else {
                    showAlert('projectAlert', `File '${file.name}' is not an image.`, 'error');
                }
            }
        }

        /**
         * Handles the upload and preview of certificate files.
         * @param {Event} e - The change event from the file input.
         */
        function handleCertUpload(e) {
            const file = e.target.files[0];
            const preview = document.getElementById('certPreview');
            preview.innerHTML = ''; // Clear previous preview
            
            if (file) {
                preview.innerHTML = `<p>📄 ${file.name} selected</p>`;
            }
        }

        /**
         * Adds a new project to local storage and updates the UI.
         */
        function addProject() {
            const formData = new FormData();

            // Add text fields
            formData.append('title', document.getElementById('projectTitle').value);
            formData.append('description', document.getElementById('projectDescription').value);
            formData.append('github', document.getElementById('projectGithub').value);
            formData.append('live', document.getElementById('projectLive').value);
            formData.append('category', document.getElementById('projectCategory').value);
            formData.append('created', new Date().toLocaleDateString());

            // Add tech stack array
            formData.append('techStack', JSON.stringify(currentTechStack));

            // Add selected images
            const images = document.getElementById('projectImages').files;
            for (let i = 0; i < images.length; i++) {
                formData.append('images', images[i]);
            }

            
            fetch('/add-project', {
                method: 'POST',
                body: formData // no need for content-type header
            })
            .then(response => response.json())
            .then(data => {
                showAlert('projectAlert', '✅ Project added to MongoDB!', 'success');
                document.getElementById('projectForm').reset();
                currentTechStack = [];
                updateTechTags();
                document.getElementById('imagePreview').innerHTML = '';
            })
            .catch(error => {
                console.error('Error:', error);
                showAlert('projectAlert', '❌ Failed to add project.', 'error');
            });
        }
        document.getElementById('projectForm').addEventListener('submit', function (e) {
            e.preventDefault(); // Prevent default form submission
            addProject();       // Call your function
        });

        
        document.getElementById('projectImages').addEventListener('change', function () {
            const previewContainer = document.getElementById('imagePreview');
            previewContainer.innerHTML = ''; // Clear old previews

            const files = this.files;
            if (files.length === 0) {
                previewContainer.innerHTML = '<p>No images selected</p>';
                return;
            }

            for (let i = 0; i < files.length; i++) {
                const file = files[i];

                if (!file.type.startsWith('image/')) continue;

                const reader = new FileReader();

                reader.onload = function (e) {
                    const img = document.createElement('img');
                    img.src = e.target.result;
                    img.style.height = '100px';
                    img.style.margin = '8px';
                    img.style.border = '1px solid #ccc';
                    img.style.borderRadius = '8px';
                    previewContainer.appendChild(img);
                };

                reader.readAsDataURL(file);
            }
        });











        document.getElementById('certFile').addEventListener('change', function () {
            const preview = document.getElementById('certPreview');
            preview.innerHTML = ''; // clear old

            const file = this.files[0];
            if (!file) return;

            const fileType = file.type;

            if (fileType.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = function (e) {
                    const img = document.createElement('img');
                    img.src = e.target.result;
                    img.style.height = '100px';
                    img.style.margin = '10px';
                    img.style.border = '1px solid #ccc';
                    img.style.borderRadius = '8px';
                    preview.appendChild(img);
                };
                reader.readAsDataURL(file);
            } else if (fileType === 'application/pdf') {
                const pdfIcon = document.createElement('div');
                pdfIcon.innerHTML = '📄 <b>' + file.name + '</b>';
                pdfIcon.style.margin = '10px';
                preview.appendChild(pdfIcon);
            } else {
                preview.innerHTML = '<p>Unsupported file type</p>';
            }
        });

        document.getElementById('certificateForm').addEventListener('submit', function (e) {
            e.preventDefault();
            addCertificate();
        });

        function addCertificate() {
            const formData = new FormData();
            formData.append('title', document.getElementById('certTitle').value);
            formData.append('issuer', document.getElementById('certIssuer').value);
            formData.append('category', document.getElementById('certCategory').value);
            formData.append('description', document.getElementById('certDescription').value);
            formData.append('created', new Date().toLocaleDateString());

            const file = document.getElementById('certFile').files[0];
            if (file) formData.append('certificate', file);

            fetch('/add-certificates', {
                method: 'POST',
                body: formData
            })
            .then(response => response.json())
            .then(data => {
                alert('✅ Certificate uploaded successfully!');
                document.getElementById('certificateForm').reset();
                document.getElementById('certPreview').innerHTML = '';
            })
            .catch(error => {
                console.error('❌ Error uploading certificate:', error);
            });
        }












         


        /**
         * Adds a new certificate to local storage and updates the UI.
         */

        /**
         * Deletes a project from local storage after confirmation.
         * @param {number} id - The ID of the project to delete.
         */
        function deleteProject(id) {
            showConfirmationModal('Are you sure you want to delete this project?', (confirmed) => {
                if (confirmed) {
                    let projects = JSON.parse(localStorage.getItem('adminProjects') || '[]');
                    projects = projects.filter(p => p.id !== id);
                    localStorage.setItem('adminProjects', JSON.stringify(projects));
                    loadProjectsList();
                    updateStats();
                    showAlert('projectAlert', 'Project deleted successfully!', 'success');
                }
            });
        }

        /**
         * Deletes a certificate from local storage after confirmation.
         * @param {number} id - The ID of the certificate to delete.
         */
        function deleteCertificate(id) {
            showConfirmationModal('Are you sure you want to delete this certificate?', (confirmed) => {
                if (confirmed) {
                    let certificates = JSON.parse(localStorage.getItem('adminCertificates') || '[]');
                    certificates = certificates.filter(c => c.id !== id);
                    localStorage.setItem('adminCertificates', JSON.stringify(certificates));
                    loadCertificatesList();
                    updateStats();
                    showAlert('certificateAlert', 'Certificate deleted successfully!', 'success');
                }
            });
        }

        /**
         * Deletes a feedback item from local storage after confirmation.
         * @param {number} index - The index of the feedback item to delete.
         */
        function deleteFeedback(index) {
            showConfirmationModal('Are you sure you want to delete this feedback?', (confirmed) => {
                if (confirmed) {
                    let feedback = JSON.parse(localStorage.getItem('projectComments') || '[]');
                    feedback.splice(index, 1); // Remove item at specific index
                    localStorage.setItem('projectComments', JSON.stringify(feedback));
                    loadFeedbackList();
                    updateStats();
                    showAlert('feedbackAlert', 'Feedback deleted successfully!', 'success');
                }
            });
        }

        /**
         * Populates the projects table with data from local storage.
         */
 /*       function loadProjectsList() {
            const projects = JSON.parse(localStorage.getItem('adminProjects') || '[]');
            const tbody = document.getElementById('projectsList');
            
            tbody.innerHTML = projects.map(project => `
                <tr>
                    <td>${project.title}</td>
                    <td>${project.techStack.join(', ')}</td>
                    <td>${project.created}</td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn btn-primary btn-small" onclick="editProject(${project.id})">Edit</button>
                            <button class="btn btn-danger btn-small" onclick="deleteProject(${project.id})">Delete</button>
                        </div>
                    </td>
                </tr>
            `).join('');
        } */

        /**
         * Populates the certificates table with data from local storage.
         */
        function loadCertificates() {
                fetch('/show-certificates')
                    .then(response => response.json())
                    .then(certificates => {
                        const tbody = document.getElementById('certificatesList');
                        tbody.innerHTML = ''; // Clear previous rows

                        certificates.forEach(cert => {
                            const row = document.createElement('tr');

                            row.innerHTML = `
                                <td>${cert.title || ''}</td>
                                <td>${cert.issuer || ''}</td>
                                <td>${cert.category || ''}</td>
                                <td>${cert.date || ''}</td>
                                <td>
                                    <button onclick="viewCertificate('${cert.image_url || ''}', '${cert.pdf_url || ''}', '${cert.title}')">View</button>
                                </td>
                            `;

                            tbody.appendChild(row);
                        });
                    })
                    .catch(error => {
                        console.error("Failed to load certificates:", error);
                    });
            }

            // Optional: Function to handle the "View" button
            function viewCertificate(imageUrl, pdfUrl, title) {
                window.open(`/certificate-view?title=${encodeURIComponent(title)}&image=${encodeURIComponent(imageUrl)}&pdf=${encodeURIComponent(pdfUrl)}`, '_blank');
            }

            // Load on page load
            window.onload = loadCertificates;
        /**
         * Populates the feedback table with data from local storage.
         */
            function loadFeedbackListFromServer() {
                const tbody = document.getElementById('feedbackList');
                tbody.innerHTML = ''; // Clear existing rows

                fetch('/get_feedback')
                    .then(response => response.json())
                    .then(feedback => {
                        if (!Array.isArray(feedback)) {
                            console.error("Invalid feedback format:", feedback);
                            return;
                        }

                        tbody.innerHTML = feedback.map((item, index) => `
                            <tr>
                                <td>${'★'.repeat(item.rating)}${'☆'.repeat(5 - item.rating)}</td>
                                <td>${item.comment}</td>
                                <td>${item.date}</td>
                                <td>
                                    <button class="btn btn-danger btn-small" onclick="deleteFeedback(${index})">Delete</button>
                                </td>
                            </tr>
                        `).join('');
                    })
                    .catch(error => {
                        console.error("Error fetching feedback:", error);
                        tbody.innerHTML = `<tr><td colspan="4">Error loading feedback</td></tr>`;
                    });
            }

            // Call the function on page load
            document.addEventListener("DOMContentLoaded", loadFeedbackListFromServer);

        /**
         * Loads all data lists (projects, certificates, feedback).
         */
        function loadAllData() {
            loadProjectsList();
            loadCertificatesList();
            loadFeedbackList();
        }

        /**
         * Updates the statistics displayed on the dashboard.
         */
        function updateStats() {
            const projects = JSON.parse(localStorage.getItem('adminProjects') || '[]');
            const certificates = JSON.parse(localStorage.getItem('adminCertificates') || '[]');
            const feedback = JSON.parse(localStorage.getItem('projectComments') || '[]');
            
            document.getElementById('projectCount').textContent = projects.length;
            document.getElementById('certificateCount').textContent = certificates.length;
            document.getElementById('feedbackCount').textContent = feedback.length;
            document.getElementById('lastUpdate').textContent = new Date().toLocaleDateString();
        }

        /**
         * Displays a temporary alert message.
         * @param {string} containerId - The ID of the HTML element to display the alert in.
         * @param {string} message - The message to display.
         * @param {string} type - The type of alert ('success' or 'error').
         */
        function showAlert(containerId, message, type) {
            const container = document.getElementById(containerId);
            container.className = `alert alert-${type} show`; // Add show class
            container.textContent = message;
            setTimeout(() => {
                container.classList.remove('show'); // Hide after 3 seconds
                container.textContent = ''; // Clear message
            }, 3000);
        }

        /**
         * Placeholder for edit project functionality.
         * @param {number} id - The ID of the project to edit.
         */
        function editProject(id) {
            showAlert('projectAlert', 'Edit functionality is not yet implemented for projects.', 'error');
        }

        /**
         * Placeholder for edit certificate functionality.
         * @param {number} id - The ID of the certificate to edit.
         */
        function editCertificate(id) {
            showAlert('certificateAlert', 'Edit functionality is not yet implemented for certificates.', 'error');
        }

        /**
         * Initializes local storage with sample data if it's empty.
         */
        function loadData() {
            // Initialize with some sample data if none exists
            if (!localStorage.getItem('adminProjects')) {
                localStorage.setItem('adminProjects', JSON.stringify([
                    {
                        id: 1,
                        title: 'Portfolio Website',
                        description: 'A personal portfolio website showcasing projects and skills.',
                        github: 'https://github.com/youruser/portfolio',
                        live: 'https://yourportfolio.com',
                        techStack: ['HTML', 'CSS', 'JavaScript', 'React'],
                        created: '01/15/2023'
                    },
                    {
                        id: 2,
                        title: 'E-commerce Backend',
                        description: 'Robust backend for an e-commerce platform with user authentication and product management.',
                        github: 'https://github.com/youruser/ecommerce-backend',
                        live: '',
                        techStack: ['Node.js', 'Express', 'MongoDB'],
                        created: '03/20/2023'
                    }
                ]));
            }
            if (!localStorage.getItem('adminCertificates')) {
                localStorage.setItem('adminCertificates', JSON.stringify([
                    {
                        id: 101,
                        title: 'AWS Certified Solutions Architect – Associate',
                        issuer: 'Amazon Web Services',
                        date: '2024-01-20',
                        category: 'cloud',
                        description: 'Validated expertise in designing distributed systems on AWS.',
                        created: '01/20/2024'
                    },
                    {
                        id: 102,
                        title: 'Google Project Management Certificate',
                        issuer: 'Google (Coursera)',
                        date: '2023-08-10',
                        category: 'management',
                        description: 'Completed a comprehensive program on project management principles.',
                        created: '08/10/2023'
                    }
                ]));
            }
            if (!localStorage.getItem('projectComments')) {
                localStorage.setItem('projectComments', JSON.stringify([
                    {
                        rating: 5,
                        comment: 'Excellent design and very responsive!',
                        date: '07/10/2024'
                    },
                    {
                        rating: 4,
                        comment: 'Good functionality, could use more features.',
                        date: '07/08/2024'
                    }
                ]));
            }
        }

        /**
         * Shows the custom confirmation modal.
         * @param {string} message - The message to display in the modal.
         * @param {function(boolean): void} callback - The callback function to execute after confirmation (true for confirm, false for cancel).
         */
        function showConfirmationModal(message, callback) {
            const modal = document.getElementById('confirmationModal');
            document.getElementById('modalMessage').textContent = message;
            confirmCallback = callback;
            modal.style.display = 'flex'; // Use flex to center content
        }

        /**
         * Hides the custom confirmation modal.
         */
        function hideModal() {
            const modal = document.getElementById('confirmationModal');
            modal.style.display = 'none';
            confirmCallback = null; // Clear the callback
        }
  