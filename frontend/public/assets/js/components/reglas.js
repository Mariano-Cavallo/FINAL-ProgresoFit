// Reglas que comparten los formularios de registro y de edición de perfil.
const TIPOS_IMAGEN = ['image/jpeg', 'image/png', 'image/webp'];
const MAXIMO_IMAGEN = 2 * 1024 * 1024; // el mismo límite que el backend

export const obligatorio = (mensaje) => ({
    validar: (input) => input.value.trim().length > 0,
    mensaje,
});

export const imagenOpcional = (mensaje) => ({
    validar: (input) => {
        if (input.files.length === 0) return null; // vacío → neutro
        const [archivo] = input.files;
        return TIPOS_IMAGEN.includes(archivo.type) && archivo.size <= MAXIMO_IMAGEN;
    },
    mensaje: `${mensaje} debe ser una imagen JPG, PNG o WEBP de hasta 2 MB.`,
});

export const telefonoOpcional = {
    validar: (input) => (input.value.trim() === '' ? null : /^[\d\s()+-]+$/.test(input.value)),
    mensaje: 'El teléfono solo puede tener números, espacios, +, - y paréntesis.',
};

// Registro: la contraseña es obligatoria y se repite.
export const repetirObligatoria = (idOriginal) => ({
    validar: (input) => input.value !== '' && input.value === input.form.querySelector('#' + idOriginal).value,
    mensaje: 'La contraseña es obligatoria y debe coincidir con la ingresada.',
});

// Edición: dejar ambas vacías significa "no cambiarla".
export const repetirOpcional = (idOriginal) => ({
    validar: (input) => {
        const original = input.form.querySelector('#' + idOriginal).value;
        return input.value === '' && original === '' ? null : input.value === original;
    },
    mensaje: 'Las contraseñas no coinciden.',
});

// Solo hace falta la contraseña actual si se quiere cambiar.
export const contraActual = {
    validar: (input) => {
        if (input.form.querySelector('#contra_nueva').value === '') return null;
        return input.value !== '';
    },
    mensaje: 'Para cambiar la contraseña ingresá la actual.',
};
