document.addEventListener('DOMContentLoaded', function () {
  console.log('Admin Dashboard loaded');
  
  const sidebar = document.querySelector('.sidebar nav ul');
  const statCards = document.querySelectorAll('.stat-card');
  const chartCanvas = document.getElementById('serviceChart');

  // Check if chart canvas exists
  if (!chartCanvas) {
    console.error('Chart canvas not found!');
    return;
  }

  console.log('Chart canvas found:', chartCanvas);

  // Animate stat cards on load
  statCards.forEach((card, i) => {
    card.style.opacity = 0;
    setTimeout(() => {
      card.style.transition = 'opacity 0.7s cubic-bezier(.39,.575,.56,1.000)';
      card.style.opacity = 1;
    }, 200 + i * 150);
  });

  // Create pie chart function
  function createPieChart(data) {
    console.log('Creating pie chart with data:', data);
    
    // Check if Chart.js is available
    if (typeof Chart === 'undefined') {
      console.error('Chart.js is not loaded!');
      return;
    }
    
    const ctx = chartCanvas.getContext('2d');
    
    // Destroy existing chart if it exists and has destroy method
    if (window.serviceChart && typeof window.serviceChart.destroy === 'function') {
      console.log('Destroying existing chart');
      try {
        window.serviceChart.destroy();
      } catch (error) {
        console.warn('Error destroying existing chart:', error);
      }
    }
    
    try {
      window.serviceChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: ['Gym Bookings', 'Shuttle Bookings'],
          datasets: [{
            data: [
              data.gymBookings || 0,
              data.shuttleBookings || 0
            ],
            backgroundColor: [
              '#3949ab', // Gym Bookings
              '#1565c0'  // Shuttle Bookings
            ],
            borderColor: [
              '#2c3e50',
              '#2c3e50'
            ],
            borderWidth: 2
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                padding: 20,
                usePointStyle: true,
                font: {
                  size: 12,
                  weight: 'bold'
                }
              }
            },
            tooltip: {
              callbacks: {
                label: function(context) {
                  const label = context.label || '';
                  const value = context.parsed;
                  const total = context.dataset.data.reduce((a, b) => a + b, 0);
                  const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : '0.0';
                  return `${label}: ${value} (${percentage}%)`;
                }
              }
            }
          },
          animation: {
            animateRotate: true,
            animateScale: true
          }
        }
      });
      console.log('Chart created successfully');
    } catch (error) {
      console.error('Error creating chart:', error);
      // Clear the chart variable if creation failed
      window.serviceChart = null;
    }
  }

  // Fetch dashboard stats and create pie chart
  async function fetchStats() {
    console.log('Fetching dashboard stats...');
    try {
      const res = await fetch('http://localhost:3000/api/admin/dashboard-stats');
      console.log('API response status:', res.status);
      
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      
      const data = await res.json();
      console.log('API response data:', data);
      
      if (data.success) {
        // Update stat cards with proper number formatting
        const gymBookingsElement = document.getElementById('gym-bookings-count');
        const shuttleBookingsElement = document.getElementById('shuttle-bookings-count');
        const studentCountElement = document.getElementById('student-count');
        
        if (gymBookingsElement) {
          gymBookingsElement.textContent = data.gymBookings || 0;
        }
        if (shuttleBookingsElement) {
          shuttleBookingsElement.textContent = data.shuttleBookings || 0;
        }
        if (studentCountElement) {
          studentCountElement.textContent = data.students || 0;
        }
        
        console.log('Updated stats:', {
          gymBookings: data.gymBookings,
          shuttleBookings: data.shuttleBookings,
          students: data.students
        });
        
        // Create pie chart
        createPieChart(data);
      } else {
        console.error('API returned error:', data.message || 'Unknown error');
        // Set default values
        document.getElementById('gym-bookings-count').textContent = '0';
        document.getElementById('shuttle-bookings-count').textContent = '0';
        document.getElementById('student-count').textContent = '0';
        
        // Create chart with default data
        createPieChart({
          gymBookings: 0,
          shuttleBookings: 0,
          students: 0
        });
      }
    } catch (err) {
      console.error('Failed to fetch dashboard stats:', err);
      // Set default values on error
      document.getElementById('gym-bookings-count').textContent = '0';
      document.getElementById('shuttle-bookings-count').textContent = '0';
      document.getElementById('student-count').textContent = '0';
      
      // Create chart with default data
      createPieChart({
        gymBookings: 0,
        shuttleBookings: 0,
        students: 0
      });
    }
  }

  // Wait for Chart.js to be available before creating initial chart
  function waitForChartJS() {
    if (typeof Chart !== 'undefined') {
      console.log('Chart.js is available, creating initial chart');
      createPieChart({
        gymBookings: 15,
        shuttleBookings: 8,
        students: 0
      });
      
      // Initialize dashboard
      fetchStats();
      
      // Refresh stats every 30 seconds
      setInterval(fetchStats, 30000);
    } else {
      console.log('Chart.js not yet loaded, retrying in 100ms...');
      setTimeout(waitForChartJS, 100);
    }
  }

  // Start waiting for Chart.js
  waitForChartJS();
});
