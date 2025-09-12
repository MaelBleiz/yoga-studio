document.addEventListener("DOMContentLoaded", function() {
    const faqQuestions = document.querySelectorAll('.faq-question');
    
    faqQuestions.forEach(question => {
        question.addEventListener("click", function() {
            const answer = question.nextElementSibling; // Get the corresponding answer

            // Toggle the 'active' class instead of directly manipulating display
            if (answer.classList.contains('active')) {
                answer.classList.remove('active'); // Hide answer if it's open
            } else {
                answer.classList.add('active'); // Show answer if it's closed
            }
        });
    });
});
