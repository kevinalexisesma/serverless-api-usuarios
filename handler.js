const AWS = require('aws-sdk');
const dynamo = new AWS.DynamoDB.DocumentClient();
const sqs = new AWS.SQS();
const sns = new AWS.SNS();

module.exports.createUser = async (event) => {
  const body = JSON.parse(event.body);
  const params = {
    TableName: 'usuarios',
    Item: {
      id: body.id,
      nombre: body.nombre,
      email: body.email
    }
  };

  try {
    await dynamo.put(params).promise();

    await sqs.sendMessage({
      QueueUrl: process.env.SQS_URL,
      MessageBody: JSON.stringify(params.Item)
    }).promise();

    return { statusCode: 201, body: JSON.stringify(params.Item) };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
};


module.exports.getUser = async (event) => {
  const id = event.pathParameters.id;
  const params = {
    TableName: 'usuarios',
    Key: { id }
  };

  try {
    const result = await dynamo.get(params).promise();
    if (!result.Item) {
      return { statusCode: 404, body: JSON.stringify({ error: "Usuario no encontrado" }) };
    }
    return { statusCode: 200, body: JSON.stringify(result.Item) };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
};

module.exports.updateUser = async (event) => {
  const id = event.pathParameters.id;
  const body = JSON.parse(event.body);
  const params = {
    TableName: 'usuarios',
    Key: { id },
    UpdateExpression: "set nombre = :n, email = :e",
    ExpressionAttributeValues: {
      ":n": body.nombre,
      ":e": body.email
    },
    ReturnValues: "ALL_NEW"
  };

  try {
    const result = await dynamo.update(params).promise();
    return { statusCode: 200, body: JSON.stringify(result.Attributes) };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
};


module.exports.deleteUser = async (event) => {
  const id = event.pathParameters.id;
  const params = {
    TableName: 'usuarios',
    Key: { id }
  };

  try {
    await dynamo.delete(params).promise();
    return { statusCode: 200, body: JSON.stringify({ message: "Usuario eliminado" }) };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
};

module.exports.enviarCorreos = async (event) => {
  for (const record of event.Records) {
    const usuario = JSON.parse(record.body);

    await sns.publish({
      TopicArn: process.env.SNS_TOPIC,
      Message: `Nuevo usuario creado: ${usuario.nombre} (${usuario.email})`
    }).promise();
  }

  return { statusCode: 200, body: "Correos enviados" };
};