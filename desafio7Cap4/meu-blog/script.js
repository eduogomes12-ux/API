
const API = "https://jsonplaceholder.typicode.com";

const postsContainer = document.getElementById("posts");
const detalhes = document.getElementById("detalhes");
const listaPosts = document.getElementById("lista-posts");

// Listar posts
async function carregarPosts() {
    try {
        postsContainer.innerHTML = "Carregando posts...";

        const resposta = await fetch(`${API}/posts`);
        const posts = await resposta.json();

        postsContainer.innerHTML = "";

        posts.slice(0, 10).forEach(post => {
            const div = document.createElement("div");

            div.className = "post";

            div.innerHTML = `
                <h3>${post.title}</h3>
                <p>${post.body.substring(0, 80)}...</p>
                <button onclick="abrirPost(${post.id})">
                    Ler mais
                </button>
            `;

            postsContainer.appendChild(div);
        });

    } catch (erro) {
        postsContainer.innerHTML = "Erro ao carregar posts.";
    }
}

// Abrir detalhes e comentários simultaneamente
async function abrirPost(id) {
    listaPosts.classList.add("escondido");
    detalhes.classList.remove("escondido");

    document.getElementById("titulo-post").innerText = "Carregando...";
    document.getElementById("conteudo-post").innerText = "";
    document.getElementById("comentarios").innerHTML = "Carregando comentários...";

    try {
        const [respostaPost, respostaComentarios] = await Promise.all([
            fetch(`${API}/posts/${id}`),
            fetch(`${API}/posts/${id}/comments`)
        ]);

        const post = await respostaPost.json();
        const comentarios = await respostaComentarios.json();

        document.getElementById("titulo-post").innerText = post.title;
        document.getElementById("conteudo-post").innerText = post.body;

        const container = document.getElementById("comentarios");
        container.innerHTML = "";

        comentarios.forEach(comentario => {
            const div = document.createElement("div");

            div.className = "comentario";

            div.innerHTML = `
                <h4>${comentario.name}</h4>
                <p>${comentario.body}</p>
            `;

            container.appendChild(div);
        });

        document.getElementById("form-comentario").dataset.postId = id;

    } catch (erro) {
        document.getElementById("titulo-post").innerText =
            "Erro ao carregar publicação.";
        document.getElementById("comentarios").innerHTML = "";
    }
}

// Enviar novo comentário
document.getElementById("form-comentario").addEventListener("submit", async function(event) {
    event.preventDefault();

    const nome = document.getElementById("nome").value;
    const mensagem = document.getElementById("mensagem").value;
    const postId = this.dataset.postId;

    try {
        const resposta = await fetch(`${API}/comments`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                postId: Number(postId),
                name: nome,
                body: mensagem
            })
        });

        const novoComentario = await resposta.json();

        const div = document.createElement("div");
        div.className = "comentario";

        const titulo = document.createElement("h4");
        titulo.innerText = novoComentario.name;

        const texto = document.createElement("p");
        texto.innerText = novoComentario.body;

        div.appendChild(titulo);
        div.appendChild(texto);

        document.getElementById("comentarios").appendChild(div);

        this.reset();

        alert("Comentário enviado com sucesso!");

    } catch (erro) {
        alert("Erro ao enviar comentário.");
    }
});

// Voltar para a lista
function voltar() {
    detalhes.classList.add("escondido");
    listaPosts.classList.remove("escondido");
}

// Iniciar aplicação
carregarPosts();
