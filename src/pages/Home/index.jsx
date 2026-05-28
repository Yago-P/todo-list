import { useState } from "react";
import "./style.css";
import { supabase } from "../../services/supabase";

function Home() {
  // ABRIR JANELAS DA INTERFACE:
  const [containerCadTasks, setContainerCadTasks] = useState(false); // ABRIR CADASTRO DE TAREFAS
  const [containerLista, setContainerLista] = useState(false); // ABRIR LISTA DE TAREFAS

  // STATES INPUTS
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [status, setStatus] = useState("");

  // STATE LISTA DE TAREFAS
  const [tasks, setTasks] = useState([]);

  // STATE ERRORS
  const [titleError, setTitleError] = useState(""); // NOME DA TAREFA VAZIO
  const [dueDateError, setDueDateError] = useState(""); // DATA INVÁLIDA
  const [tasksError, setTasksError] = useState(""); // NÃO POSSUI NENHUMA TAREFA CADASTRADA

  const [search, setSearch] = useState("");

  // MENSAGEM DE SUCESSO
  const [successMessage, setSuccessMessage] = useState("");

  // FUNÇÕES

  // HABILITA ABRIR E FECHAR JANELA
  function abrirContainer(name) {
    if (name === setContainerCadTasks) {
      if (containerCadTasks === true) {
        setContainerCadTasks(false);
      } else {
        setContainerCadTasks(true);
        setContainerLista(false);
      }
    }

    if (name === setContainerLista) {
      if (containerLista === true) {
        setContainerLista(false);
      } else {
        setContainerLista(true);
        setContainerCadTasks(false);
      }
    }
  }

  // VALIDAÇÕES E CADASTRO DE TAREFAS
  async function cadTask(e) {
    e.preventDefault();

    // TRATAMENTO DE STRING-DATA PARA VALIDAÇÃO
    const hoje = new Date().toISOString().split("T")[0];

    if (title === "") {
      setTitleError("Nome da tarefa obrigatório");
      return;
    }

    if (dueDate === "") {
      setDueDateError("Selecione uma data");
      return;
    } else if (dueDate < hoje) {
      setDueDateError("Coloque uma data válida");
      return;
    }

    setTitleError("");
    setDueDateError("");

    const { data, error } = await supabase.from("tasks").insert([
      {
        title,
        description,
        due_date: dueDate,
        completed: false,
      },
    ]);

    if (error) {
      alert(JSON.stringify(error));
      console.log(error);
      return;
    }

    setSuccessMessage("Tarefa criada com sucesso!");
    setTimeout(() => {
      setSuccessMessage("");
    }, 2000);

    // LIMPA INPUT APÓS CADASTRO
    setTitle("");
    setDescription("");
    setDueDate("");

    mostrarLista();
  }

  // VALIDAÇÕES E MOSTRAR LISTA DE TAREFAS
  async function mostrarLista() {
    console.log("clicou");

    const { data, error } = await supabase.from("tasks").select("*");

    console.log("DATA:", data);
    console.log("ERROR:", error);

    if (error) {
      alert(JSON.stringify(error));
      return;
    }

    setTasks(data);
  }

  // DELETAR DO BANCO
  async function deletarTask(id) {
    const { error } = await supabase.from("tasks").delete().eq("id", id);

    if (error) {
      alert(JSON.stringify(error));
      return;
    }

    setTasks(tasks.filter((task) => task.id !== id));
  }

  // EDITAR TAREFA
  async function editarTask(task) {
    const novoTitulo = prompt("Novo título", task.title);
    const novaDescricao = prompt("Nova descrição", task.description);

    if (!novoTitulo || !novaDescricao) return;

    const { error } = await supabase
      .from("tasks")
      .update({
        title: novoTitulo,
        description: novaDescricao,
      })
      .eq("id", task.id);

    if (error) {
      alert("Erro ao editar");
      return;
    }

    mostrarLista();
  }

  // MUDAR STATUS
  async function mudarStatus(task) {
    const { error } = await supabase
      .from("tasks")
      .update({
        completed: !task.completed,
      })
      .eq("id", task.id);

    if (error) {
      alert("Erro ao atualizar status");
      return;
    }

    mostrarLista();
  }

  return (
    <header>
      <div className="containerBoasVindas">
        <h1 className="myHeader">
          Seja muito bem vindo ao Gerenciador de Tarefas!
        </h1>
      </div>

      <section>
        <h1 className="containerVamosComecar">Vamos Começar?</h1>

        <div className="actionsButtons">
          <div className="containerAdd">
            <button
              className="buttonAdd"
              onClick={() => abrirContainer(setContainerCadTasks)}
            >
              Adcionar
            </button>
          </div>

          <div className="containerLista">
            <button
              className="buttonLista"
              onClick={async () => {
                abrirContainer(setContainerLista);
                await mostrarLista();
              }}
            >
              Lista
            </button>
          </div>
        </div>

        {containerCadTasks && (
          <div className="containerCadTarefas">
            {successMessage && <div>{successMessage}</div>}
            <form className="formCadTask" onSubmit={cadTask}>
              <label htmlFor="title">Nome da Tarefa</label>
              <input
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setTitleError("");
                }}
              />
              {titleError && <div>{titleError}</div>}

              <label htmlFor="description">Descrição</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />

              <label htmlFor="dueDate">Prazo</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => {
                  setDueDate(e.target.value);
                  setDueDateError("");
                }}
              />
              {dueDateError && <div>{dueDateError}</div>}
              <div></div>

              <button type="submit">ADD</button>
            </form>
          </div>
        )}

        <div className="searchContainer">
          <input
            type="text"
            placeholder="Pesquisar tarefa..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {containerLista && (
          <div className="containerListTasks">
            <div className="colunasTab">
              <span></span>
              <span>Título</span>
              <span>Descrição</span>
              <span>Prazo</span>
              <span>Status</span>
              <span>Ações</span>
            </div>

            {tasks
              .sort((a, b) => new Date(a.due_date) - new Date(b.due_date))
              .filter((task) => {
                if (search === "") {
                  return task;
                }
                if (
                  task.title.toLowerCase().includes(search.toLowerCase()) ||
                  task.description.toLowerCase().includes(search.toLowerCase())
                ) {
                  return task;
                }
              })
              .map((task) => (
                <div className="taskRow" key={task.id}>
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => mudarStatus(task)}
                  />

                  <span>{task.title}</span>
                  <span>{task.description}</span>

                  <span>
                    {new Date(task.due_date).toLocaleDateString("pt-BR")}
                  </span>

                  <span>{task.completed ? "Concluída" : "Pendente"}</span>

                  <div className="actions">
                    <button onClick={() => editarTask(task)}>✏️</button>
                    <button onClick={() => deletarTask(task.id)}>🗑️</button>
                  </div>
                </div>
              ))}
          </div>
        )}
      </section>
    </header>
  );
}

export default Home;
