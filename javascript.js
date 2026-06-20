let books = JSON.parse(localStorage.getItem('booksky_books')) || [];
let editingId = null;

const showNotification = (message, isError = false) => {
    const alertContainer = document.getElementById("alertContainer");
    const alertDiv = document.createElement("div");
    const bgColor = isError ? "bg-danger" : "bg-success"; 
    alertDiv.className = `alert ${bgColor} text-white shadow-lg fade show d-flex align-items-center p-3 mb-2`;
    alertDiv.style.borderRadius = "10px";
    alertDiv.style.transition = "all 0.3s ease";
    alertDiv.innerHTML = `<strong>${message}</strong>`;
    alertContainer.appendChild(alertDiv);
    
    setTimeout(() => {
        alertDiv.classList.remove("show");
        setTimeout(() => alertDiv.remove(), 200);
    }, 3000);
};

// Function to get current Date, Day and Time
const getFormattedDateTime = () => {
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' };
    const dateDay = now.toLocaleDateString('en-US', options);
    const time = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    return `${dateDay} | ${time}`;
};

// LocalStorage-la save panna
const saveToLocalStorage = () => {
    localStorage.setItem('booksky_books', JSON.stringify(books));
};

// UI-la books-ah render panna
const renderBooks = () => {
    const bookContainer = document.getElementById("bookContainer");
    bookContainer.innerHTML = ""; 

    books.forEach(book => {
        const col = document.createElement("div");
        col.className = "col-12 col-md-6 col-lg-4 mb-4 d-flex book-col animate-card";
        col.id = `book-${book.id}`;
        col.style.transition = "opacity 0.3s ease, transform 0.3s ease, width 0.3s ease";
        
        const statusClass = book.isRead ? "bg-success text-white" : "bg-warning text-dark";
        const statusText = book.isRead ? "Read" : "Unread";

        col.innerHTML = `
            <div class="card w-100 p-4 d-flex flex-column bg-dark text-white border-0 position-relative shadow book-card-hover" style="border-radius: 30px;">
                
                <span class="badge ${statusClass} position-absolute shadow-sm" 
                        style="top: 20px; right: 20px; cursor: pointer; font-size: 14px; user-select: none; z-index: 10; transition: background-color 0.3s, transform 0.2s;" 
                        onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'"
                        onclick="toggleStatus(${book.id})">${statusText}</span>

                <div style="padding-right: 60px;">
                    <h4 class="fw-bold mt-2 book-title" style="display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin-bottom: 0.5rem;">
                        <span style="color: salmon;">Book title: </span> 
                        <span class="fw-normal val-title">${book.title}</span>
                    </h4>
                    
                    <h5 class="fw-bold book-author" style="display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin-bottom: 0.5rem;">
                        <span style="color: salmon;">Author: </span> 
                        <span class="fw-normal val-author">${book.author}</span>
                    </h5>
                </div>
                
                <div class="mt-2 flex-grow-1" style="max-height: 200px; overflow-y: auto; text-align: justify; padding-right: 10px; white-space: pre-wrap;">
                    <p class="m-0"><span class="fw-bold" style="color: salmon;">Description: </span><span class="val-desc">${book.description}</span></p>
                </div>

                <div class="mt-3" style="font-size: 11px; color: #aaa;">
                    <i class="bi bi-clock"></i> <span class="val-timestamp">${book.timestamp}</span>
                </div>
                
                <div class="mt-3 pt-2 border-top border-secondary">
                    <button class="btn px-3 py-1 me-2 mt-2 fw-medium shadow-sm" style="background-color: rgb(247, 48, 88); color: black; border-radius: 10px; transition: transform 0.2s;" onmouseover="this.style.transform='scale(1.1)'" onmouseout="this.style.transform='scale(1)'" onclick="removeBook(${book.id})">Delete</button>
                    <button class="btn px-4 py-1 mt-2 fw-medium shadow-sm" style="background-color: #f8c146; color: black; border-radius: 10px; transition: transform 0.2s;" onmouseover="this.style.transform='scale(1.1)'" onmouseout="this.style.transform='scale(1)'" onclick="editBook(${book.id})">Edit</button>
                </div>
            </div>
        `;
        
        bookContainer.appendChild(col);
    });
};

document.addEventListener("DOMContentLoaded", () => {
    const saveBtn = document.getElementById("saveBtn");
    const clearBtn = document.getElementById("clearBtn");
    const searchInput = document.getElementById("searchInput");
    const openAddModalBtn = document.getElementById("openAddModalBtn");
    
    const bookTitle = document.getElementById("bookTitle");
    const bookAuthor = document.getElementById("bookAuthor");
    const bookDescription = document.getElementById("bookDescription");
    const modalTitle = document.getElementById("modalTitle");

    // Page load aagumbodhu localstorage-la irukka data-va render panrom
    renderBooks();
    
    const clearInputs = () => {
        bookTitle.value = "";
        bookAuthor.value = "";
        bookDescription.value = "";
    };
    
    clearBtn.addEventListener("click", clearInputs);

    openAddModalBtn.addEventListener("click", () => {
        editingId = null;
        modalTitle.innerText = "Add Book";
        saveBtn.innerText = "Add";
        clearInputs();
        
        const modalElement = document.getElementById('addBookModal');
        const modalInstance = bootstrap.Modal.getOrCreateInstance(modalElement);
        modalInstance.show();
    });

    saveBtn.addEventListener("click", (event) => {
        event.preventDefault();
        
        if(bookTitle.value.trim() === "" || bookAuthor.value.trim() === "" || bookDescription.value.trim() === ""){
            showNotification("Please fill in all fields!", true);
            return;
        }

        if(editingId !== null) {
            // Edit book logic
            const bookIndex = books.findIndex(b => b.id === editingId);
            if(bookIndex !== -1) {
                books[bookIndex].title = bookTitle.value;
                books[bookIndex].author = bookAuthor.value;
                books[bookIndex].description = bookDescription.value;
                books[bookIndex].timestamp = `Updated: ${getFormattedDateTime()}`;
                showNotification("Book updated successfully!");
            }
        } else {
            // Add new book logic
            const newBook = {
                id: Date.now(), // Unique ID generate panrom
                title: bookTitle.value,
                author: bookAuthor.value,
                description: bookDescription.value,
                timestamp: getFormattedDateTime(),
                isRead: false
            };
            books.push(newBook);
            showNotification("Book added successfully!");
        }

        saveToLocalStorage();
        renderBooks();

        // Check if search is active after render
        const searchEvent = new Event('input');
        searchInput.dispatchEvent(searchEvent);

        const modalElement = document.getElementById('addBookModal');
        const modalInstance = bootstrap.Modal.getInstance(modalElement);
        modalInstance.hide();
        clearInputs();
        
        editingId = null;
        modalTitle.innerText = "Add Book";
        saveBtn.innerText = "Add";
    });

    // SEARCH FUNCTIONALITY
    searchInput.addEventListener("input", function() {
        const query = this.value.toLowerCase().trim();
        const cards = document.querySelectorAll(".book-col");
        
        cards.forEach(card => {
            const title = card.querySelector('.val-title').innerText.toLowerCase();
            
            if (title.includes(query)) {
                card.style.setProperty('display', 'flex', 'important');
                setTimeout(() => {
                    card.style.opacity = "1";
                    card.style.transform = "scale(1)";
                }, 10);
            } else {
                card.style.opacity = "0";
                card.style.transform = "scale(0.9)";
                setTimeout(() => {
                    card.style.setProperty('display', 'none', 'important');
                }, 300); 
            }
        });
    });
});

// Window global scope-la functions expose panrom (HTML inline onclick-ku work aaga)
window.removeBook = (id) => {
    const targetCard = document.getElementById(`book-${id}`);
    if (targetCard) {
        targetCard.style.opacity = '0';
        targetCard.style.transform = 'translateY(20px) scale(0.9)';
        
        setTimeout(() => {
            books = books.filter(b => b.id !== id);
            saveToLocalStorage();
            renderBooks();
            
            const searchInput = document.getElementById("searchInput");
            searchInput.dispatchEvent(new Event('input'));
            
            showNotification("Book deleted successfully!", true);
        }, 300);
    }
};

window.editBook = (id) => {
    const book = books.find(b => b.id === id);
    if (!book) return;

    editingId = id;
    
    document.getElementById("bookTitle").value = book.title;
    document.getElementById("bookAuthor").value = book.author;
    document.getElementById("bookDescription").value = book.description;
    
    document.getElementById("modalTitle").innerText = "Edit Book";
    document.getElementById("saveBtn").innerText = "Update";
    
    const modalElement = document.getElementById('addBookModal');
    const modalInstance = bootstrap.Modal.getOrCreateInstance(modalElement);
    modalInstance.show();
};

window.toggleStatus = (id) => {
    const bookIndex = books.findIndex(b => b.id === id);
    if (bookIndex !== -1) {
        books[bookIndex].isRead = !books[bookIndex].isRead;
        saveToLocalStorage();
        renderBooks();
        
        const searchInput = document.getElementById("searchInput");
        searchInput.dispatchEvent(new Event('input'));
    }
};