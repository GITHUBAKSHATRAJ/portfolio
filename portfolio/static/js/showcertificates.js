   
        // Sample certificate data with custom URLs for images and PDFs
        const certificates = [
            {
                id: 'cert001',
                title: 'Advanced JavaScript Certification',
                issuer: 'Tech Academy',
                issued_date: '2024-06-15',
                category: 'professional',
                description: 'This certification validates expertise in modern JavaScript, including ES6+, async/await, closures, and advanced DOM manipulation. Covers modern frameworks and best practices for scalable web applications.',
                skills: ['JavaScript', 'ES6+', 'Async Programming', 'DOM Manipulation', 'Web APIs'],
                image_url: 'https://via.placeholder.com/600x400/667eea/ffffff?text=JS+Cert+Image', // Replace with your image URL
                pdf_url: 'https://www.africau.edu/images/default/sample.pdf' // Replace with your PDF URL
            },
            {
                id: 'cert002',
                title: 'Data Science Fundamentals',
                issuer: 'DataCorp University',
                issued_date: '2024-03-20',
                category: 'education',
                description: 'Comprehensive certification covering statistical analysis, machine learning algorithms, data visualization, and Python programming for data science applications.',
                skills: ['Python', 'Machine Learning', 'Statistics', 'Data Visualization', 'Pandas', 'NumPy'],
                image_url: 'https://via.placeholder.com/600x400/3f4f6f/ffffff?text=Data+Science+Cert+Image', // Replace with your image URL
                pdf_url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' // Replace with your PDF URL
            },
            {
                id: 'cert003',
                title: 'Leadership Excellence Award',
                issuer: 'Business Institute',
                issued_date: '2024-01-10',
                category: 'achievement',
                description: 'Recognition for outstanding leadership qualities, team management skills, and strategic thinking in complex business environments.',
                skills: ['Leadership', 'Team Management', 'Strategic Planning', 'Communication', 'Problem Solving'],
                image_url: 'https://via.placeholder.com/600x400/f09333/ffffff?text=Leadership+Cert+Image', // Replace with your image URL
                pdf_url: 'https://pdf-obj.koalatext.com/test-100-pages.pdf' // Replace with your PDF URL
            },
            {
                id: 'cert004',
                title: 'Cloud Architecture Specialist',
                issuer: 'CloudTech Solutions',
                issued_date: '2024-05-08',
                category: 'professional',
                description: 'Advanced certification in cloud infrastructure design, deployment strategies, and scalable architecture patterns for enterprise applications.',
                skills: ['AWS', 'Azure', 'Docker', 'Kubernetes', 'Microservices', 'DevOps'],
                image_url: 'https://via.placeholder.com/600x400/0784a5/ffffff?text=Cloud+Cert+Image', // Replace with your image URL
                pdf_url: 'https://www.buds.org.cn/uploadfiles/2022/02/1645003310344549.pdf' // Replace with your PDF URL
            }
        ];

        let filteredCertificates = [...certificates];
        let currentCertificate = null;

        // DOM Elements
        const certificateList = document.getElementById('certificateList');
        const certificateDetail = document.getElementById('certificateDetail');
        const certificatesGrid = document.getElementById('certificatesGrid');
        const searchInput = document.getElementById('searchInput');
        const filterSelect = document.getElementById('filterSelect');
        const backButton = document.getElementById('backButton');
        const listViewBtn = document.getElementById('listView');
        const gridViewBtn = document.getElementById('gridView');
        const imageModal = document.getElementById('imageModal');
        const modalImage = document.getElementById('modalImage');
        const closeModal = document.getElementById('closeModal');
        const viewFullImageBtn = document.getElementById('viewFullImageBtn');
        const downloadBtn = document.getElementById('downloadBtn');

        // Initialize app
        document.addEventListener('DOMContentLoaded', init);

        function init() {
            renderCertificates();
            setupEventListeners();
            // Handle initial URL hash for direct access to certificate detail
            const initialHash = window.location.hash;
            if (initialHash.startsWith('#/certificate/')) {
                const certId = initialHash.split('/')[2];
                showCertificateDetail(certId);
            }
        }

        // Event listeners
        function setupEventListeners() {
            searchInput.addEventListener('input', filterCertificates);
            filterSelect.addEventListener('change', filterCertificates);
            backButton.addEventListener('click', showCertificateList);
            listViewBtn.addEventListener('click', () => setViewMode('list'));
            gridViewBtn.addEventListener('click', () => setViewMode('grid'));
            closeModal.addEventListener('click', closeImageModal);
            viewFullImageBtn.addEventListener('click', showFullImage);
            downloadBtn.addEventListener('click', () => downloadCertificate(currentCertificate));

            // Close modal on backdrop click
            imageModal.addEventListener('click', (e) => {
                if (e.target === imageModal) {
                    closeImageModal();
                }
            });
        }

        // Render certificates
        function renderCertificates() {
            certificatesGrid.innerHTML = '';
            const isListView = certificatesGrid.classList.contains('space-y-4'); // Check current view mode

            filteredCertificates.forEach(cert => {
                const certCard = createCertificateCard(cert);
                certificatesGrid.appendChild(certCard);
            });

            // Apply view mode classes after rendering
            if (isListView) {
                certificatesGrid.className = 'space-y-4';
            } else {
                certificatesGrid.className = 'grid gap-6 md:grid-cols-2 lg:grid-cols-3';
            }
        }

        // Create certificate card
        function createCertificateCard(cert) {
            const card = document.createElement('div');
            card.className = 'certificate-card bg-white rounded-xl shadow-md overflow-hidden cursor-pointer transform transition-all duration-300 hover:shadow-xl';

            const categoryColors = {
                education: 'bg-blue-100 text-blue-800',
                professional: 'bg-green-100 text-green-800',
                achievement: 'bg-yellow-100 text-yellow-800'
            };

            card.innerHTML = `
                <div class="aspect-video bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden">
                    <img src="${cert.image_url}" alt="${cert.title}" class="w-full h-full object-cover">
                </div>
                <div class="p-6">
                    <div class="flex items-center justify-between mb-3">
                        <span class="inline-block px-3 py-1 text-xs font-medium rounded-full ${categoryColors[cert.category] || 'bg-gray-100 text-gray-800'}">
                            ${cert.category.charAt(0).toUpperCase() + cert.category.slice(1)}
                        </span>
                        <span class="text-sm text-gray-500">${formatDate(cert.issued_date)}</span>
                    </div>
                    <h3 class="text-xl font-bold text-gray-900 mb-2">${cert.title}</h3>
                    <p class="text-gray-600 mb-3">${cert.issuer}</p>
                    <p class="text-gray-700 text-sm mb-4 line-clamp-3">${cert.description}</p>
                    <button class="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium">
                        Show Certificate
                    </button>
                </div>
            `;

            card.addEventListener('click', () => showCertificateDetail(cert.id));
            return card;
        }

        // Show certificate detail
        function showCertificateDetail(certId) {
            currentCertificate = certificates.find(cert => cert.id === certId);
            if (!currentCertificate) {
                console.error('Certificate not found:', certId);
                return;
            }

            // Update detail view
            document.getElementById('certTitle').textContent = currentCertificate.title;
            document.getElementById('certIssuer').textContent = currentCertificate.issuer;
            document.getElementById('certDate').textContent = formatDate(currentCertificate.issued_date);
            document.getElementById('certCategory').textContent = currentCertificate.category.charAt(0).toUpperCase() + currentCertificate.category.slice(1);
            document.getElementById('certDescription').textContent = currentCertificate.description;
            document.getElementById('certImage').src = currentCertificate.image_url;
            document.getElementById('pdfViewer').src = currentCertificate.pdf_url;

            // Render skills
            const skillsContainer = document.getElementById('certSkills');
            skillsContainer.innerHTML = '';
            currentCertificate.skills.forEach(skill => {
                const skillTag = document.createElement('span');
                skillTag.className = 'inline-block bg-gray-100 text-gray-800 text-sm px-3 py-1 rounded-full';
                skillTag.textContent = skill;
                skillsContainer.appendChild(skillTag);
            });

            // Switch views with animation
            certificateList.classList.add('hidden');
            certificateDetail.classList.remove('hidden');
            certificateDetail.classList.add('slide-in');

            // Update URL
            window.history.pushState({}, '', `#/certificate/${certId}`);
        }

        // Show certificate list
        function showCertificateList() {
            certificateDetail.classList.add('hidden');
            certificateDetail.classList.remove('slide-in'); // Remove slide-in class when hiding
            certificateList.classList.remove('hidden');
            certificateList.classList.add('fade-in');

            // Update URL
            window.history.pushState({}, '', '#/');
        }

        // Filter certificates
        function filterCertificates() {
            const searchTerm = searchInput.value.toLowerCase();
            const selectedCategory = filterSelect.value;

            filteredCertificates = certificates.filter(cert => {
                const matchesSearch = cert.title.toLowerCase().includes(searchTerm) ||
                                    cert.issuer.toLowerCase().includes(searchTerm) ||
                                    cert.description.toLowerCase().includes(searchTerm);

                const matchesCategory = !selectedCategory || cert.category === selectedCategory;

                return matchesSearch && matchesCategory;
            });

            renderCertificates();
        }

        // Set view mode
        function setViewMode(mode) {
            if (mode === 'list') {
                certificatesGrid.className = 'space-y-4';
                listViewBtn.classList.add('text-blue-300');
                gridViewBtn.classList.remove('text-blue-300');
            } else { // grid
                certificatesGrid.className = 'grid gap-6 md:grid-cols-2 lg:grid-cols-3';
                gridViewBtn.classList.add('text-blue-300');
                listViewBtn.classList.remove('text-blue-300');
            }
        }

        // Show full image
        function showFullImage() {
            if (currentCertificate && currentCertificate.image_url) {
                modalImage.src = currentCertificate.image_url;
                imageModal.classList.remove('hidden');
                imageModal.classList.add('fade-in');
            } else {
                console.warn('No image URL available for full screen view.');
            }
        }

        // Close image modal
        function closeImageModal() {
            imageModal.classList.add('hidden');
            imageModal.classList.remove('fade-in');
        }

        // Download certificate
        function downloadCertificate(cert) {
            if (cert && cert.pdf_url) {
                const link = document.createElement('a');
                link.href = cert.pdf_url;
                link.download = `${cert.title.replace(/\s+/g, '_')}_Certificate.pdf`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            } else {
                console.warn('No PDF URL available for download.');
            }
        }

        // Format date
        function formatDate(dateString) {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        }

        // Handle browser back/forward
        window.addEventListener('popstate', () => {
            const hash = window.location.hash;
            if (hash.startsWith('#/certificate/')) {
                const certId = hash.split('/')[2];
                showCertificateDetail(certId);
            } else {
                showCertificateList();
            }
        });
    