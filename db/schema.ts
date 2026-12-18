import { primaryKey,sqliteTable,text,integer } from "drizzle-orm/sqlite-core"
export const inquiries=sqliteTable('inquiries',{
 id: integer('id').primaryKey(),
 name:text('name').notNull(),email:text('email').notNull(),message:text('message').notNull(),
 receivedAt:integer('received_at').notNull()
})

export const daily=sqliteTable('daily',{
 day:text('day').primaryKey(),
 home:integer('home').notNull().default(0),
 recruiter:integer('recruiter').notNull().default(0),
 resume:integer('resume').notNull().default(0),
 accepted:integer('accepted').notNull().default(0),
 failed:integer('failed').notNull().default(0)
})

export const activity=sqliteTable('activity',{
 bucket:text('bucket').notNull(),kind:text('kind').notNull(),label:text('label').notNull(),
 hits:integer('hits').notNull().default(1)
},table=>[primaryKey({columns:[table.bucket,table.kind,table.label]})])
export const inboxState=sqliteTable('inbox_state',{
 id:integer('id').primaryKey().references(()=>inquiries.id),status:text('status').notNull()
})
export const settings=sqliteTable('settings',{
 key:text('key').primaryKey(),value:text('value').notNull()
})
