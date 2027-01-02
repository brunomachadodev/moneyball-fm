import { Type as T, type Static, type TProperties, type TSchema } from '@sinclair/typebox'

const obj = <P extends TProperties>(p:P) => T.Object(p,{additionalProperties:false})
const maybe = <S extends TSchema>(s:S) => T.Union([s,T.Null()])
const choice = <const S extends string[]>(...items:S) => T.Unsafe<S[number]>({type:'string',enum:items})
const text = T.String()
const id = T.String({pattern:'\\S'})
const bool = T.Boolean()
const int = T.Integer({minimum:0,maximum:Number.MAX_SAFE_INTEGER})
const digest = T.String({pattern:'^[a-f0-9]{64}$'})
const time = T.String({pattern:'^\\d{4}-\\d\\d-\\d\\dT\\d\\d:\\d\\d:\\d\\d(\\.\\d{3})?Z$'})
const date = T.String({pattern:'^\\d{4}-\\d\\d-\\d\\d$'})
const currency = T.Literal('EUR')
const money = obj({currency,lowMinor:int,highMinor:int,period:choice('year','week','once')})
const value = T.Union([text,int,money])
const cell = obj({columnPosition:maybe(int),raw:text,unit:maybe(id),reason:maybe(id),
  state:choice('known','unknown','unavailable','notApplicable','invalid','unresolved'),value:maybe(value)})
const group = T.Record(T.String({pattern:'^[a-z][a-zA-Z0-9]+$'}),cell,{additionalProperties:false})
const row = obj({id,recordNumber:int,playerId:maybe(id),resolution:choice('representative','duplicate','unresolved'),
  context:group,performance:group,financials:group})
const scope = obj({
  saveAlias:maybe(id),gameDate:maybe(date),season:maybe(id),period:maybe(id),competitions:T.Array(id),division:maybe(id),
  coverage:choice('confirmed','unconfirmed'),ownClubCheck:maybe(choice('identified','preExcluded','unconfirmed')),
  sameSaveConfirmed:maybe(bool),rateVerified:bool,
  demandEvidence:maybe(obj({sourceId:id,lowPosition:int,highPosition:int,source:id,recordedAt:time,currency,period:choice('year','week')})),
  language:T.Literal('en'),currency,payPeriod:choice('year','week'),gameBuild:maybe(id),exporterVersion:maybe(id)
})
const source = obj({id,kind:choice('marketCsv','squadCsv','manualSquad'),sourceDigest:maybe(digest),rowCount:int,
  expectedCount:maybe(int),partialAccepted:bool,scope,
  columns:T.Array(obj({position:int,label:text,field:maybe(id),treatment:choice('mapped','ignored','unresolved')}),{maxItems:256}),
  rows:T.Array(row,{minItems:1,maxItems:25000})})
const workspace = obj({
  benchmark:obj({division:maybe(id),position:T.Literal('ST C'),minimumMinutes:int,thresholdMode:choice('topQuarter','fixed'),fixedMinimum:maybe(T.String({pattern:'^\\d{1,10}(\\.\\d{1,4})?$'}))}),
  budget:obj({transferCap:maybe(money),annualWageCap:maybe(money)}),
  discover:obj({includeOverlaps:bool}),
  explorer:obj({preset:choice('compact','shooting','financials'),search:text,rowScope:choice('results','eligible','imported'),
    maximumAge:maybe(int),includeOverlaps:bool,keepUnknownWages:bool,sortField:id,sortEndpoint:maybe(choice('lower','upper')),
    sortDirection:choice('ascending','descending'),entryScope:maybe(choice('discoverResults','imported'))}),
  comparison:obj({leftPlayerId:maybe(id),rightPlayerId:maybe(id),opponent:choice('market','squad'),tab:choice('performance','costs'),
    origin:maybe(choice('discover','explorer','shortlist'))}),
  navigation:obj({view:choice('discover','explorer','comparison','shortlist'),returnView:maybe(choice('discover','explorer','comparison','shortlist')),
    inspectedPlayerId:maybe(id),reviewPlayerId:maybe(id),shortlistFilter:id,rowAnchorId:maybe(id),expandedSections:T.Array(id)})
})
const windowDates=obj({start:date,end:date})
const archive=obj({
  base:windowDates,basePeriod:maybe(id),baseCompetitions:T.Array(id),
  snapshots:T.Array(obj({dates:windowDates,source,sameSave:T.Literal(true)}))
})
export const schema = obj({
  format:T.Literal('moneyball-fm'),formatVersion:T.Union([T.Literal(1),T.Literal(2),T.Literal(3)]),savedAt:time,
  history:T.Optional(archive),
  squadPlayerId:T.Optional(maybe(id)),
  project:obj({id,saveAlias:id,ownClub:maybe(id),currency,displayPayPeriod:choice('year','week')}),
  rules:obj({profileId:T.Literal('ST01'),methodVersion:id,mappingVersion:T.Literal(1)}),
  market:source,squad:maybe(source),players:T.Array(obj({id,externalNamespace:maybe(id),externalId:maybe(id)})),
  reviews:T.Array(obj({playerId:id,shortlisted:bool,decision:maybe(choice('scout','watch','pass')),note:text,
    activeAskingPriceId:maybe(id),activeWageRequestId:maybe(id)})),
  quotes:T.Array(obj({id,playerId:id,kind:choice('askingPrice','wageRequest'),amount:money,gameDate:date,source:id,recordedAt:time})),
  corrections:T.Array(obj({id,sourceId:id,rowId:maybe(id),field:id,replacement:T.Union([value,T.Array(id)]),reason:id,source:id,recordedAt:time})),
  workspace,integrity:obj({algorithm:T.Literal('SHA-256'),canonicalization:T.Literal('RFC 8785'),digest})
})
export type Document = Static<typeof schema>
export type Project = Omit<Document,'integrity'|'savedAt'>
export type Source = Document['market']

// Only market CSV rows are packed. Squad records can be manual or sparse.
const packedRow=obj({...T.Omit(row,['context','performance','financials']).properties,
  raw:T.Array(text,{maxItems:256})})
const packedSource=obj({...source.properties,rows:T.Array(packedRow,{minItems:1,maxItems:25000})})
const packedArchive=obj({...archive.properties,snapshots:T.Array(obj({dates:windowDates,source:packedSource,sameSave:T.Literal(true)}))})
export const packedSchema=obj({...T.Omit(schema,['integrity']).properties,
  market:packedSource,history:T.Optional(packedArchive)})
export type Packed=Static<typeof packedSchema>
