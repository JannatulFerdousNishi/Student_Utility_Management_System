// about.js - Modern Swiper Implementation

// Initialize Swiper for Campus Gallery
const campusSwiper = new Swiper('.campus-swiper', {
  // Optional parameters
  direction: 'horizontal',
  loop: true,
  autoplay: {
    delay: 3000,
    disableOnInteraction: false,
  },
  
  // Navigation arrows
  navigation: {
    nextEl: '.swiper-button-next',
    prevEl: '.swiper-button-prev',
  },
  
  // Pagination
  pagination: {
    el: '.swiper-pagination',
    clickable: true,
  },
  
  // Responsive breakpoints
  breakpoints: {
    320: {
      slidesPerView: 1,
      spaceBetween: 10
    },
    768: {
      slidesPerView: 1,
      spaceBetween: 20
    },
    1024: {
      slidesPerView: 1,
      spaceBetween: 30
    }
  },
  
  // Effect
  effect: 'slide',
  speed: 600,
  
  // Auto height
  autoHeight: true,
});

// Initialize Swiper for Student Life Gallery
const studentLifeSwiper = new Swiper('.student-life-swiper', {
  // Optional parameters
  direction: 'horizontal',
  loop: true,
  autoplay: {
    delay: 4000,
    disableOnInteraction: false,
  },
  
  // Navigation arrows
  navigation: {
    nextEl: '.swiper-button-next',
    prevEl: '.swiper-button-prev',
  },
  
  // Pagination
  pagination: {
    el: '.swiper-pagination',
    clickable: true,
  },
  
  // Responsive breakpoints
  breakpoints: {
    320: {
      slidesPerView: 1,
      spaceBetween: 10
    },
    768: {
      slidesPerView: 1,
      spaceBetween: 20
    },
    1024: {
      slidesPerView: 1,
      spaceBetween: 30
    }
  },
  
  // Effect
  effect: 'slide',
  speed: 600,
  
  // Auto height
  autoHeight: true,
});

// Add smooth scroll behavior for better UX
document.addEventListener('DOMContentLoaded', function() {
  // Smooth scrolling for anchor links
  const links = document.querySelectorAll('a[href^="#"]');
  links.forEach(link => {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });

  // Add fade-in animation for sections
  const sections = document.querySelectorAll('section');
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }
    });
  }, observerOptions);

  sections.forEach(section => {
    section.style.opacity = '0';
    section.style.transform = 'translateY(20px)';
    section.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(section);
  });

  // Add hover effects for images
  const images = document.querySelectorAll('img');
  images.forEach(img => {
    img.addEventListener('mouseenter', function() {
      this.style.transform = 'scale(1.05)';
    });
    
    img.addEventListener('mouseleave', function() {
      this.style.transform = 'scale(1)';
    });
  });

  // Add loading animation
  window.addEventListener('load', function() {
    document.body.style.opacity = '1';
  });
});

// Pause autoplay when user interacts with swiper
campusSwiper.on('touchStart', function() {
  campusSwiper.autoplay.stop();
});

campusSwiper.on('touchEnd', function() {
  campusSwiper.autoplay.start();
});

studentLifeSwiper.on('touchStart', function() {
  studentLifeSwiper.autoplay.stop();
});

studentLifeSwiper.on('touchEnd', function() {
  studentLifeSwiper.autoplay.start();
});

// Add keyboard navigation
document.addEventListener('keydown', function(e) {
  if (e.key === 'ArrowLeft') {
    campusSwiper.slidePrev();
    studentLifeSwiper.slidePrev();
  }
  if (e.key === 'ArrowRight') {
    campusSwiper.slideNext();
    studentLifeSwiper.slideNext();
  }
});

// Add touch gesture support for mobile
let touchStartX = 0;
let touchEndX = 0;

document.addEventListener('touchstart', function(e) {
  touchStartX = e.changedTouches[0].screenX;
});

document.addEventListener('touchend', function(e) {
  touchEndX = e.changedTouches[0].screenX;
  handleSwipe();
});

function handleSwipe() {
  const swipeThreshold = 50;
  const diff = touchStartX - touchEndX;
  
  if (Math.abs(diff) > swipeThreshold) {
    if (diff > 0) {
      // Swipe left - next slide
      campusSwiper.slideNext();
      studentLifeSwiper.slideNext();
    } else {
      // Swipe right - previous slide
      campusSwiper.slidePrev();
      studentLifeSwiper.slidePrev();
    }
  }
}
