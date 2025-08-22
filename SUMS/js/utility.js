// Gym Service Slider
const gymSlider = document.querySelector('.slider-gym');
const prevBtnGym = document.querySelector('.prev-btn-gym');
const nextBtnGym = document.querySelector('.next-btn-gym');

// Shuttle Service Slider
const shuttleSlider = document.querySelector('.slider-shuttle');
const prevBtnShuttle = document.querySelector('.prev-btn-shuttle');
const nextBtnShuttle = document.querySelector('.next-btn-shuttle');

// Function to go to the next slide
function nextSlide(slider) {
  const firstImage = slider.querySelector('img:first-child');
  slider.appendChild(firstImage); // Move the first image to the end of the slider
}

// Function to go to the previous slide
function prevSlide(slider) {
  const lastImage = slider.querySelector('img:last-child');
  const firstImage = slider.querySelector('img:first-child');
  slider.insertBefore(lastImage, firstImage); // Move the last image to the beginning of the slider
}

// GymService Slider navigation
nextBtnGym.addEventListener('click', () => {
  nextSlide(gymSlider); // Move to the next slide for GymService
});

prevBtnGym.addEventListener('click', () => {
  prevSlide(gymSlider); // Move to the previous slide for GymService
});

// ShuttleService Slider navigation
nextBtnShuttle.addEventListener('click', () => {
  nextSlide(shuttleSlider); // Move to the next slide for ShuttleService
});

prevBtnShuttle.addEventListener('click', () => {
  prevSlide(shuttleSlider); // Move to the previous slide for ShuttleService
});

// Automatically slide every 10 seconds (10000 milliseconds)
setInterval(() => {
  nextSlide(gymSlider);  // Move to the next slide for GymService every 10 seconds
}, 2000);

setInterval(() => {
  nextSlide(shuttleSlider);  // Move to the next slide for ShuttleService every 10 seconds
}, 2000);
