const IDBnombres = indexedDB.open("xdokpanabase", 1);

IDBnombres.addEventListener("upgradeneeded", () => {
    const db = IDBnombres.result;
    db.createObjectStore("nombres", {
        key: "id",
        autoIncrement: true
    });
});

IDBnombres.addEventListener("success", () => {
    leer();
});

const leer = () => {
    let fragmento = document.createDocumentFragment();
    const request = operaciones("readonly", "Todos los datos se han leido correctamente");
    const cursor = request.openCursor();
    document.querySelector(".nombres").innerHTML = "";
    cursor.addEventListener("success", () => {
        if (cursor.result) {
            fragmento.appendChild(nombresHTML(cursor.result.key, cursor.result.value));
            cursor.result.continue();
        } document.querySelector(".nombres").appendChild(fragmento);
    });

    cursor.addEventListener("error", () => {
        console.log("Algo salio mal");
    });
};

const agregar = (obj) => {
    const request = operaciones("readwrite", "Los datos se han agregado correctamente");
    const addOp = request.add(obj);
    addOp.addEventListener("success", () => {
        console.log("Se agrego");
    });

    addOp.addEventListener("error", () => {
        console.log("Algo salio mal");
    });
};

const eliminar = (key) => {
    const request = operaciones("readwrite", "Los datos se han eliminado correctamente");
    const deleteOp = request.delete(key);
    deleteOp.addEventListener("success", () => {
        console.log("Se elimino");
    });

    deleteOp.addEventListener("error", () => {
        console.log("No se elimino");
    });
};

const editar = (obj, key) => {
    const request = operaciones("readwrite", "Los datos se han editado correctamente");
    const editOp = request.put(obj, key);
    editOp.addEventListener("success", () => {
        console.log("Los datos se editaron correctamente");
    });

    editOp.addEventListener("error", () => {
        console.log("Los datos no se editaron correctamente");
    });
};

const operaciones = (op, msg) => {
    const db = IDBnombres.result;
    const transaction = db.transaction("nombres", op);
    const objectStore = transaction.objectStore("nombres");
    transaction.addEventListener("complete", () => {
        console.log(msg);
    });

    return objectStore;
};

const nombresHTML = (key, name) => {
    const nombre = document.createElement("div");
    const h2 = document.createElement("h2");
    const opciones = document.createElement("div");
    const saveBtn = document.createElement("button");
    const deleteBtn = document.createElement("button");

    nombre.classList.add("nombre");
    opciones.classList.add("opciones");
    saveBtn.classList.add("saveBtn");
    saveBtn.classList.add("desactivado");
    deleteBtn.classList.add("deleteBtn");

    saveBtn.disabled = true;

    saveBtn.textContent = "Guardar";
    deleteBtn.textContent = "Eliminar";

    opciones.appendChild(saveBtn);
    opciones.appendChild(deleteBtn);

    h2.textContent = name.nombre;
    h2.setAttribute("contenteditable", "true");

    nombre.appendChild(h2);
    nombre.appendChild(opciones);

    h2.addEventListener("keyup", () => {
        saveBtn.disabled = false;
        saveBtn.classList.remove("desactivado");
    });

    document.addEventListener("dblclick", () => {
        h2.textContent = name.nombre;
    });

    saveBtn.addEventListener("click", () => {
        editar({nombre: h2.textContent}, key);
    });

    deleteBtn.addEventListener("click", () => {
        eliminar(key);
        leer();
    });

    return nombre;
};



document.getElementById("addBtn").addEventListener("click", () => {
    let nombre = document.getElementById("name").value;
    agregar({nombre});
    leer();
});