// Wait until the entire DOM is updated (including dynamically loaded components)
document.addEventListener("DOMContentLoaded", () => {
  console.log("DOM fully loaded, but header might not be ready yet");

  // Use MutationObserver to detect when the header is added
  const observer = new MutationObserver(() => {
      const menuToggle = document.querySelector(".menu-toggle");
      const nav = document.querySelector("header nav");

      if (menuToggle) {
          console.log("menuToggle found! Adding event listener...");
          observer.disconnect(); // Stop observing once found

          menuToggle.addEventListener("click", (event) => {
              event.stopPropagation();
              console.log("Menu toggle clicked");
              nav.classList.toggle("active");
          });

          // Close nav when clicking outside
          document.addEventListener("click", function(event) {
              if (nav.classList.contains("active")) {
                  // If click is outside nav and menuToggle
                  if (!nav.contains(event.target) && !menuToggle.contains(event.target)) {
                      nav.classList.remove("active");
                  }
              }
          });
      }
  });

  // Observe changes in the body (or a specific container where the header is inserted)
  observer.observe(document.body, { childList: true, subtree: true });
});
