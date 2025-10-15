
        // Gallery functionality
        let currentImageIndex = 0;
        const images = document.querySelectorAll('.gallery-image');
        const dots = document.querySelectorAll('.gallery-dot');

        function showSlide(index) {
            images.forEach((img, i) => {
                img.classList.toggle('active', i === index);
            });
            dots.forEach((dot, i) => {
                dot.classList.toggle('active', i === index);
            });
        }

        function currentSlide(index) {
            currentImageIndex = index - 1;
            showSlide(currentImageIndex);
        }

        // Auto-advance slideshow
        setInterval(() => {
            currentImageIndex = (currentImageIndex + 1) % images.length;
            showSlide(currentImageIndex);
        }, 5000);

        // Star rating functionality
        const stars = document.querySelectorAll('.star');
        let selectedRating = 0;

        stars.forEach((star, index) => {
            star.addEventListener('click', () => {
                selectedRating = index + 1;
                updateStars();
            });

            star.addEventListener('mouseover', () => {
                highlightStars(index + 1);
            });
        });

        document.querySelector('.stars').addEventListener('mouseleave', () => {
            updateStars();
        });

        function highlightStars(rating) {
            stars.forEach((star, index) => {
                star.classList.toggle('active', index < rating);
            });
        }

        function updateStars() {
            highlightStars(selectedRating);
        }

// Feedback form functionality (Submit to Flask)
        document.getElementById('feedbackForm').addEventListener('submit', async (e) => {
            e.preventDefault();

            const commentText = document.getElementById('commentText').value.trim();

            if (selectedRating === 0) {
                alert('Please select a rating!');
                return;
            }

            if (commentText === '') {
                alert('Please enter a comment!');
                return;
            }

            const feedback = {
                rating: selectedRating,
                comment: commentText
            };

            try {
                const res = await fetch('/submit_feedback', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(feedback)
                });

                const data = await res.json();

                if (data.success) {
                    alert('Thank you for your feedback!');
                    selectedRating = 0;
                    updateStars();
                    document.getElementById('commentText').value = '';
                    displayComments(); // reload comments from Flask context
                } else {
                    alert('Error: ' + (data.error || 'Unknown error'));
                }
            } catch (error) {
                console.error(error);
                alert('Failed to submit feedback');
            }
        });

        // Display comments function
// Display comments function (Fetch from MongoDB via Flask)
        async function displayComments() {
            try {
                const res = await fetch('/get_feedback'); // Flask route to fetch all comments
                const comments = await res.json();

                const commentsList = document.getElementById('commentsList');

                if (!comments || comments.length === 0) {
                    commentsList.innerHTML = '<p style="text-align: center; color: #888;">No comments yet. Be the first to leave feedback!</p>';
                    return;
                }

                commentsList.innerHTML = comments.map(comment => `
                    <div class="comment">
                        <div class="comment-header">
                            <div class="comment-rating">
                                ${'★'.repeat(comment.rating)}${'☆'.repeat(5 - comment.rating)}
                            </div>
                            <div class="comment-date">${new Date(comment.date).toLocaleDateString()}
                            </div>
                        </div>
                        <div class="comment-text">${comment.comment}</div>
                    </div>
                `).join('');
            } catch (error) {
                console.error('Failed to load comments:', error);
                document.getElementById('commentsList').innerHTML = '<p style="color:red;text-align:center;">Failed to load comments.</p>';
            }
        }

        // Load comments on page load
        document.addEventListener('DOMContentLoaded', displayComments);
   