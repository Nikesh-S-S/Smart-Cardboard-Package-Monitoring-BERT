// Select all images
const images = document.querySelectorAll(".Image img");
const modal = document.createElement("div");
modal.classList.add("modal");
document.body.appendChild(modal);

let currentIndex = 0;
let imgArray = [];

images.forEach((img, index) => {
  imgArray.push(img.src);
  img.addEventListener("click", () => {
    openModal(index);
  });
});

// Function to Open Modal
function openModal(index) {
  currentIndex = index;
  modal.innerHTML = `
    <span class="close">&times;</span>
    <span class="prev">&#10094;</span>
    <img class="modal-content" src="${imgArray[currentIndex]}">
    <span class="next">&#10095;</span>
  `;
  modal.style.display = "flex";

  // Close button
  document.querySelector(".close").addEventListener("click", () => {
    modal.style.display = "none";
  });

  // Next Image
  document.querySelector(".next").addEventListener("click", () => {
    currentIndex = (currentIndex + 1) % imgArray.length;
    document.querySelector(".modal-content").src = imgArray[currentIndex];
  });

  // Previous Image
  document.querySelector(".prev").addEventListener("click", () => {
    currentIndex = (currentIndex - 1 + imgArray.length) % imgArray.length;
    document.querySelector(".modal-content").src = imgArray[currentIndex];
  });
}

// Close Modal on Clicking Outside
modal.addEventListener("click", (e) => {
  if (e.target === modal) {
    modal.style.display = "none";
  }
});
