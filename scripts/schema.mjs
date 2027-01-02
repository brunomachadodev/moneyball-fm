import Ajv from 'ajv/dist/2020.js'
import standalone from 'ajv/dist/standalone/index.js'
import { writeFileSync } from 'node:fs'
import { schema, packedSchema } from '../src/project/schema.ts'

const ajv = new Ajv({strict:true,ownProperties:true,code:{source:true,esm:true}})
const validate = ajv.compile(schema)
writeFileSync(new URL('../src/project/validate.js',import.meta.url),standalone(ajv,validate))

const packed = ajv.compile(packedSchema)
writeFileSync(new URL('../src/project/validatePacked.js',import.meta.url),standalone(ajv,packed))
