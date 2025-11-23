let usuarios = [
  { id: "1", nombre: "Kevin", email: "kevin@example.com" },
  { id: "2", nombre: "Ana", email: "ana@example.com" }
];

module.exports.getUser = async (event) => {
  const id = event.pathParameters.id;
  const user = usuarios.find(u => u.id === id);
  return {
    statusCode: user ? 200 : 404,
    body: JSON.stringify(user || { error: "Usuario no encontrado" })
  };
};

module.exports.createUser = async (event) => {
  const body = JSON.parse(event.body);
  usuarios.push(body);
  return {
    statusCode: 201,
    body: JSON.stringify(body)
  };
};

module.exports.updateUser = async (event) => {
  const id = event.pathParameters.id;
  const body = JSON.parse(event.body);
  let user = usuarios.find(u => u.id === id);
  if (user) {
    user.nombre = body.nombre;
    user.email = body.email;
    return { statusCode: 200, body: JSON.stringify(user) };
  }
  return { statusCode: 404, body: JSON.stringify({ error: "Usuario no encontrado" }) };
};

module.exports.deleteUser = async (event) => {
  const id = event.pathParameters.id;
  usuarios = usuarios.filter(u => u.id !== id);
  return { statusCode: 200, body: JSON.stringify({ message: "Usuario eliminado" }) };
};
