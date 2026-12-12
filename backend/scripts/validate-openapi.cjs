const SwaggerParser = require('@apidevtools/swagger-parser');

SwaggerParser.validate('openapi.yaml')
  .then((api) => process.stdout.write('OpenAPI ' + api.openapi + ' hợp lệ.\n'))
  .catch((error) => {
    process.stderr.write(error.message + '\n');
    process.exitCode = 1;
  });
