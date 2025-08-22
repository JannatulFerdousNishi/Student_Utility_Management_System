// Wait for the document to be fully loaded
document.addEventListener("DOMContentLoaded", function() {

  // Function to toggle visibility of route details
  function toggleDetails(routeId) {
    const routeDetails = document.getElementById(routeId);
    const toggleButton = routeDetails.previousElementSibling.querySelector(".toggle-btn");

    // If details are currently hidden, show them
    if (routeDetails.style.display === "none" || routeDetails.style.display === "") {
      routeDetails.style.display = "block"; // Show details
      toggleButton.textContent = "Hide Details"; // Change button text to "Hide"
    } else {
      routeDetails.style.display = "none"; // Hide details
      toggleButton.textContent = "View Details"; // Change button text back to "View"
    }
  }

  // Attach event listeners to all route summary divs
  const routeSummaries = document.querySelectorAll('.route-summary');
  routeSummaries.forEach(function(routeSummary) {
    routeSummary.addEventListener('click', function() {
      const routeId = routeSummary.nextElementSibling.id;
      toggleDetails(routeId);
    });
  });
});
