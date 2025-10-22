import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";
import { 
  getAuth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut 
} from "https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js";
import { 
  getFirestore, 
  collection, 
  addDoc, 
  getDocs, 
  deleteDoc, 
  doc, 
  updateDoc 
} from "https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js";

// 🔧 Configuración Firebase
const firebaseConfig = {
  apiKey: "AIzaSyDRkwywvbJ5PCjwVASzQIoNz5GKxMCXvSU",
  authDomain: "mi-red-social-815c2.firebaseapp.com",
  projectId: "mi-red-social-815c2",
  storageBucket: "mi-red-social-815c2.appspot.com",
  messagingSenderId: "604381047367",
  appId: "1:604381047367:web:328355801f12c9d8425f62"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Elementos del DOM
const authContainer = document.getElementById("authContainer");
const appContainer = document.getElementById("app");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const registerBtn = document.getElementById("registerBtn");
const loginBtn = document.getElementById("loginBtn");
const logoutBtn = document.getElementById("logoutBtn");
const postInput = document.getElementById("postInput");
const postBtn = document.getElementById("postBtn");
const postsContainer = document.getElementById("postsContainer");

// 🔐 Registro
registerBtn.addEventListener("click", async () => {
  try {
    await createUserWithEmailAndPassword(auth, emailInput.value, passwordInput.value);
    alert("Registro exitoso. Ahora puedes iniciar sesión.");
  } catch (error) {
    alert("Error: " + error.message);
  }
});

// 🔑 Inicio de sesión
loginBtn.addEventListener("click", async () => {
  try {
    await signInWithEmailAndPassword(auth, emailInput.value, passwordInput.value);
    authContainer.classList.add("hidden");
    appContainer.classList.remove("hidden");
    loadPosts();
  } catch (error) {
    alert("Error: " + error.message);
  }
});

// 🚪 Cerrar sesión
logoutBtn.addEventListener("click", async () => {
  await signOut(auth);
  authContainer.classList.remove("hidden");
  appContainer.classList.add("hidden");
});

// 📝 Crear publicación
postBtn.addEventListener("click", async () => {
  const text = postInput.value.trim();
  if (!text) return alert("Escribe algo antes de publicar.");
  const user = auth.currentUser;
  await addDoc(collection(db, "posts"), {
    text,
    user: user.email,
    uid: user.uid, // guardamos ID del usuario
    date: new Date().toISOString()
  });
  postInput.value = "";
  loadPosts();
});

// 🗑️ Eliminar publicación
async function deletePost(id) {
  await deleteDoc(doc(db, "posts", id));
  loadPosts();
}

// ✏️ Editar publicación
async function startEdit(id, oldText) {
  const postDiv = document.getElementById(`post-${id}`);
  if (!postDiv) return;

  const textP = postDiv.querySelector("p");
  const buttonsDiv = postDiv.querySelector(".buttons");

  // Crear campo editable
  const textarea = document.createElement("textarea");
  textarea.value = oldText;
  textarea.classList.add("edit-area");

  // Botones
  const saveBtn = document.createElement("button");
  saveBtn.textContent = "Guardar";
  saveBtn.classList.add("save-btn");

  const cancelBtn = document.createElement("button");
  cancelBtn.textContent = "Cancelar";
  cancelBtn.classList.add("cancel-btn");

  // Reemplazar elementos
  postDiv.replaceChild(textarea, textP);
  buttonsDiv.innerHTML = "";
  buttonsDiv.appendChild(saveBtn);
  buttonsDiv.appendChild(cancelBtn);

  // Guardar cambios
  saveBtn.addEventListener("click", async () => {
    const newText = textarea.value.trim();
    if (!newText) return alert("El texto no puede estar vacío.");
    await updateDoc(doc(db, "posts", id), { text: newText });
    loadPosts();
  });

  cancelBtn.addEventListener("click", () => loadPosts());
}

// 📥 Cargar publicaciones
async function loadPosts() {
  postsContainer.innerHTML = "";
  const querySnapshot = await getDocs(collection(db, "posts"));
  const currentUser = auth.currentUser;

  querySnapshot.forEach((docu) => {
    const post = docu.data();
    const date = new Date(post.date).toLocaleString("es-CO", {
      dateStyle: "short",
      timeStyle: "short",
    });

    const div = document.createElement("div");
    div.classList.add("post");
    div.id = `post-${docu.id}`;

    // Mostrar botones solo si el post es del usuario actual
    const isOwner = currentUser && post.uid === currentUser.uid;
    const buttonsHTML = isOwner
      ? `
        <div class="buttons">
          <button onclick="startEdit('${docu.id}', \`${post.text.replace(/`/g, "\\`")}\`)">Editar</button>
          <button onclick="deletePost('${docu.id}')">Eliminar</button>
        </div>
      `
      : "";

    div.innerHTML = `
      <strong>${post.user}</strong>
      <small style="color:#777;">📅 ${date}</small>
      <p>${post.text}</p>
      ${buttonsHTML}
    `;

    postsContainer.appendChild(div);
  });
}

// Hacer funciones accesibles globalmente
window.deletePost = deletePost;
window.startEdit = startEdit;