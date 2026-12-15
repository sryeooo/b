const logo = document.getElementById('logo');
const clickSound = document.getElementById('click-sound');
const colors = ['#f8f3c7', '#e1e0f7', '#fde2e2'];
let colorIndex = 0;

logo.addEventListener('click', () => {
  clickSound.currentTime = 0;
  clickSound.play();

  colorIndex = (colorIndex + 1) % colors.length;
  document.body.style.backgroundColor = colors[colorIndex];

  logo.animate([
    { transform: 'scale(1)' },
    { transform: 'scale(0.92)' },
    { transform: 'scale(1.05)' },
    { transform: 'scale(0.98)' },
    { transform: 'scale(1)' }
  ], {
    duration: 500,
    easing: 'ease-out'
  });
});

const searchBtn = document.getElementById('searchBtn');
const searchContainer = document.getElementById('searchContainer');

searchBtn.addEventListener('click', () => {
  searchContainer.classList.toggle('active');
});