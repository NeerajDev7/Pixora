document.addEventListener('DOMContentLoaded', () => {
    const galleryContainer = document.getElementById('gallery-container');
    const modal = document.getElementById('modal');
    const modalImage = document.getElementById('modal-image');
    const closeButton = document.querySelector('.close-button');
    const prevButton = document.getElementById('prev-button');
    const nextButton = document.getElementById('next-button');
    const modalLikeButton = document.getElementById('like-button');
    const modalSaveButton = document.getElementById('save-button');
    const savePopover = document.getElementById('save-popover');

    const showAllButton = document.getElementById('show-all');
    const showLikedButton = document.getElementById('show-liked');
    const showSavedButton = document.getElementById('show-saved');

    let allImagesData = [];
    let currentImagesToDisplay = [];
    let currentIndex = 0;

    async function fetchImages() {
        const API_URL = 'https://picsum.photos/v2/list?page=3&limit=40';

        try {
            const response = await fetch(API_URL);
            const data = await response.json();
            allImagesData = data;
            currentImagesToDisplay = data;
            renderGallery(currentImagesToDisplay);
        } catch (error) {
            console.error('Error fetching images:', error);
            galleryContainer.innerHTML = '<p>Failed to load images. Please try again later.</p>';
        }
    }

    function renderGallery(images) {
        galleryContainer.innerHTML = '';
        if (images.length === 0) {
            galleryContainer.innerHTML = '<p>No images to display.</p>';
            return;
        }

        images.forEach((image, index) => {
            const galleryItem = document.createElement('div');
            galleryItem.classList.add('gallery-item');
            galleryItem.dataset.id = image.id;
            galleryItem.dataset.index = index;

            const img = document.createElement('img');
            img.src = image.download_url;
            img.alt = image.author;

            const overlay = document.createElement('div');
            overlay.classList.add('overlay');

            const likeBtnOverlay = document.createElement('button');
            likeBtnOverlay.classList.add('like-btn');
            likeBtnOverlay.innerHTML = '<span class="icon-heart"></span> Like';
            updateLikeButtonState(likeBtnOverlay, image.id);
            likeBtnOverlay.addEventListener('click', (event) => {
                event.stopPropagation();
                toggleLike(image.id, likeBtnOverlay);
                if (showLikedButton.classList.contains('active')) {
                    filterLikedImages();
                }
            });

            const saveBtnOverlay = document.createElement('button');
            saveBtnOverlay.classList.add('save-btn');
            saveBtnOverlay.innerHTML = '<span class="icon-save"></span> Save';
            updateSaveButtonState(saveBtnOverlay, image.id); // Update save button state
            saveBtnOverlay.addEventListener('click', (event) => {
                event.stopPropagation();
                toggleSave(image.id, image.download_url, event); // Use toggleSave
                if (showSavedButton.classList.contains('active')) {
                    filterSavedImages();
                }
            });

            overlay.appendChild(likeBtnOverlay);
            overlay.appendChild(saveBtnOverlay);

            galleryItem.appendChild(img);
            galleryItem.appendChild(overlay);
            galleryContainer.appendChild(galleryItem);

            galleryItem.addEventListener('click', () => {
                const actualIndexInCurrentDisplay = Array.from(galleryContainer.children).indexOf(galleryItem);
                openModal(actualIndexInCurrentDisplay);
            });
        });
    }

    function updateLikeButtonState(buttonElement, imageId) {
        const likedImages = JSON.parse(localStorage.getItem('likedImages')) || {};
        if (likedImages[imageId]) {
            buttonElement.classList.add('liked');
            buttonElement.innerHTML = '<span class="icon-heart"></span> Liked'; // Change text to "Liked"
        } else {
            buttonElement.classList.remove('liked');
            buttonElement.innerHTML = '<span class="icon-heart"></span> Like'; // Change text back to "Like"
        }
    }

    function updateSaveButtonState(buttonElement, imageId) {
        const savedImages = JSON.parse(localStorage.getItem('savedImages')) || {};
        if (savedImages[imageId]) {
            buttonElement.classList.add('saved');
            buttonElement.innerHTML = '<span class="icon-save"></span> Saved'; // Change text to "Saved"
        } else {
            buttonElement.classList.remove('saved');
            buttonElement.innerHTML = '<span class="icon-save"></span> Save'; // Change text back to "Save"
        }
    }

    function toggleLike(imageId, buttonElement) {
        let likedImages = JSON.parse(localStorage.getItem('likedImages')) || {};
        const isLiked = !!likedImages[imageId];

        if (isLiked) {
            delete likedImages[imageId];
        } else {
            likedImages[imageId] = true;
        }
        localStorage.setItem('likedImages', JSON.stringify(likedImages));

        if (buttonElement) {
            updateLikeButtonState(buttonElement, imageId);
        }

        if (modal.style.display === 'flex' && currentImagesToDisplay[currentIndex] && currentImagesToDisplay[currentIndex].id === imageId) {
            updateLikeButtonState(modalLikeButton, imageId);
        }
    }

    function toggleSave(imageId, imageUrl, event = null) {
        let savedImages = JSON.parse(localStorage.getItem('savedImages')) || {};
        const isSaved = !!savedImages[imageId];
        let message = '';

        if (isSaved) {
            delete savedImages[imageId];
            message = 'Image unsaved!';
        } else {
            savedImages[imageId] = imageUrl;
            message = 'Image saved!';
        }
        localStorage.setItem('savedImages', JSON.stringify(savedImages));

        // Update thumbnail button state
        const thumbnailItem = document.querySelector(`.gallery-item[data-id="${imageId}"]`);
        if (thumbnailItem) {
            const thumbnailSaveButton = thumbnailItem.querySelector('.save-btn');
            if (thumbnailSaveButton) {
                updateSaveButtonState(thumbnailSaveButton, imageId);
            }
        }
        // Update modal button state if open
        if (modal.style.display === 'flex' && currentImagesToDisplay[currentIndex] && currentImagesToDisplay[currentIndex].id === imageId) {
            updateSaveButtonState(modalSaveButton, imageId);
        }


        if (savePopover) {
            savePopover.textContent = message; // Update popover message
            if (event && event.target) {
                savePopover.showPopover(event.target);
            } else {
                savePopover.showPopover();
            }

            setTimeout(() => {
                savePopover.hidePopover();
            }, 2000);
        }
    }

    function openModal(index) {
        currentIndex = index;
        updateModalContent();
        modal.style.display = 'flex';
    }

    function updateModalContent() {
        const image = currentImagesToDisplay[currentIndex];
        if (image) {
            modalImage.src = image.download_url;
            updateLikeButtonState(modalLikeButton, image.id);
            updateSaveButtonState(modalSaveButton, image.id); // Update save state in modal
        }
    }

    closeButton.addEventListener('click', () => {
        modal.style.display = 'none';
    });

    window.addEventListener('click', (event) => {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });

    prevButton.addEventListener('click', () => {
        currentIndex = (currentIndex > 0) ? currentIndex - 1 : currentImagesToDisplay.length - 1;
        updateModalContent();
    });

    nextButton.addEventListener('click', () => {
        currentIndex = (currentIndex < currentImagesToDisplay.length - 1) ? currentIndex + 1 : 0;
        updateModalContent();
    });

    modalLikeButton.addEventListener('click', () => {
        const image = currentImagesToDisplay[currentIndex];
        if (image) {
            toggleLike(image.id, modalLikeButton);
            const thumbnailItem = document.querySelector(`.gallery-item[data-id="${image.id}"]`);
            if (thumbnailItem) {
                const thumbnailLikeButton = thumbnailItem.querySelector('.like-btn');
                if (thumbnailLikeButton) {
                    updateLikeButtonState(thumbnailLikeButton, image.id);
                }
            }
            if (showLikedButton.classList.contains('active')) {
                filterLikedImages();
                modal.style.display = 'none';
            }
        }
    });

    modalSaveButton.addEventListener('click', (event) => {
        const image = currentImagesToDisplay[currentIndex];
        if (image) {
            toggleSave(image.id, image.download_url, event);
            if (showSavedButton.classList.contains('active')) {
                filterSavedImages();
                modal.style.display = 'none'; // Close modal after unsaving in saved view
            }
        }
    });

    function setActiveButton(button) {
        document.querySelectorAll('.controls button').forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
    }

    function filterAllImages() {
        currentImagesToDisplay = allImagesData;
        renderGallery(currentImagesToDisplay);
        setActiveButton(showAllButton);
    }

    function filterLikedImages() {
        const likedImages = JSON.parse(localStorage.getItem('likedImages')) || {};
        currentImagesToDisplay = allImagesData.filter(image => likedImages[image.id]);
        renderGallery(currentImagesToDisplay);
        setActiveButton(showLikedButton);
    }

    function filterSavedImages() {
        const savedImages = JSON.parse(localStorage.getItem('savedImages')) || {};
        const savedImageIds = Object.keys(savedImages);
        currentImagesToDisplay = allImagesData.filter(image => savedImageIds.includes(image.id));

        const additionalSaved = savedImageIds
            .filter(id => !currentImagesToDisplay.some(img => img.id === id))
            .map(id => ({
                id: id,
                download_url: savedImages[id],
                author: 'Unknown'
            }));

        currentImagesToDisplay = [...currentImagesToDisplay, ...additionalSaved];
        renderGallery(currentImagesToDisplay);
        setActiveButton(showSavedButton);
    }

    showAllButton.addEventListener('click', filterAllImages);
    showLikedButton.addEventListener('click', filterLikedImages);
    showSavedButton.addEventListener('click', filterSavedImages);

    fetchImages();
    setActiveButton(showAllButton);
});