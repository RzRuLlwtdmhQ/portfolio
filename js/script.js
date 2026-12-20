document.addEventListener('DOMContentLoaded', () => {
            /**
             * Header VEGAS Slider (5 Unique 16:9 / 1920x1080 Images)
             * Local IMG/ mapping:
             *   IMG/h01.jpg, IMG/h02.jpg, IMG/h03.jpg, IMG/h04.jpg, IMG/h05.jpg
             */
            const headerSlides = [
                {
                    url: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1920&h=1080&q=90',
                    local: 'IMG/h01.jpg'
                },
                {
                    url: 'https://images.unsplash.com/photo-1554284126-aa88f22d8b74?auto=format&fit=crop&w=1920&h=1080&q=90',
                    local: 'IMG/h02.jpg'
                },
                {
                    url: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?auto=format&fit=crop&w=1920&h=1080&q=90',
                    local: 'IMG/h03.jpg'
                },
                {
                    url: 'https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?auto=format&fit=crop&w=1920&h=1080&q=90',
                    local: 'IMG/h04.jpg'
                },
                {
                    url: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=1920&h=1080&q=90',
                    local: 'IMG/h05.jpg'
                }
            ];

            const slidesContainer = document.getElementById('vegas-slides-container');
            const dotsContainer = document.getElementById('vegas-dots');
            const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            let currentSlide = 0;
            let slideInterval;

            // Create slide elements and dots
            headerSlides.forEach((slide, index) => {
                const slideDiv = document.createElement('div');
                slideDiv.className = `vegas-slide ${index === 0 ? 'active' : ''}`;
                slideDiv.style.backgroundImage = `url('${slide.local}')`;
                const localImage = new Image();
                localImage.onerror = () => {
                    slideDiv.style.backgroundImage = `url('${slide.url}')`;
                };
                localImage.src = slide.local;
                slidesContainer.appendChild(slideDiv);

                const dot = document.createElement('button');
                dot.className = `slider-dot ${index === 0 ? 'active' : ''}`;
                dot.setAttribute('aria-label', `Slide ${index + 1}`);
                dot.addEventListener('click', () => {
                    goToSlide(index);
                    resetInterval();
                });
                dotsContainer.appendChild(dot);
            });

            const slideElements = document.querySelectorAll('.vegas-slide');
            const dotElements = document.querySelectorAll('.slider-dot');

            function goToSlide(index) {
                slideElements[currentSlide].classList.remove('active');
                dotElements[currentSlide].classList.remove('active');
                currentSlide = (index + headerSlides.length) % headerSlides.length;
                slideElements[currentSlide].classList.add('active');
                dotElements[currentSlide].classList.add('active');
            }

            function nextSlide() {
                goToSlide(currentSlide + 1);
            }

            function resetInterval() {
                clearInterval(slideInterval);
                if (prefersReducedMotion) return;
                slideInterval = setInterval(nextSlide, 5500);
            }

            // Start auto slider
            resetInterval();

            // Newsletter Form Handling (No alert())
            const newsletterForm = document.getElementById('newsletter-form');
            const newsletterMsg = document.getElementById('newsletter-msg');
            if (newsletterForm) {
                newsletterForm.addEventListener('submit', (e) => {
                    e.preventDefault();
                    newsletterMsg.classList.remove('hidden');
                    newsletterForm.reset();
                });
            }

            /**
             * 6-Image Endless Marquee Slider (Right to Left)
             * Clones all slides once so CSS translateX(-50%) loops seamlessly.
             */
            const gymTrack = document.getElementById('gym-slider-track');
            if (gymTrack) {
                const slides = Array.from(gymTrack.children);
                slides.forEach((slide) => {
                    const clone = slide.cloneNode(true);
                    clone.setAttribute('aria-hidden', 'true');
                    gymTrack.appendChild(clone);
                });
            }

            document.querySelectorAll('img[data-fallback]').forEach((image) => {
                image.addEventListener('error', () => {
                    if (image.dataset.fallbackUsed) return;
                    image.dataset.fallbackUsed = 'true';
                    image.src = image.dataset.fallback;
                });
            });

            /**
             * 3-Image Same-Place Sequential Fade Animation
             * Cycles through the 3 stacked cards in the same frame automatically.
             */
            const seqCards = document.querySelectorAll('#seq-stage .seq-card');
            const seqDots = document.querySelectorAll('#seq-dots .slider-dot');
            if (seqCards.length > 0) {
                let seqIndex = 0;
                let seqTimer;

                function showSeqCard(index) {
                    seqCards[seqIndex].classList.remove('is-active');
                    if (seqDots[seqIndex]) seqDots[seqIndex].classList.remove('active');
                    seqIndex = (index + seqCards.length) % seqCards.length;
                    seqCards[seqIndex].classList.add('is-active');
                    if (seqDots[seqIndex]) seqDots[seqIndex].classList.add('active');
                }

                function startSeqTimer() {
                    clearInterval(seqTimer);
                    if (prefersReducedMotion) return;
                    seqTimer = setInterval(() => {
                        showSeqCard(seqIndex + 1);
                    }, 3500);
                }

                seqDots.forEach((dot, idx) => {
                    dot.addEventListener('click', () => {
                        showSeqCard(idx);
                        startSeqTimer();
                    });
                });

                startSeqTimer();
            }
        });
