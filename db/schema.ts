import { sqliteTable,text,integer } from "drizzle-orm/sqlite-core"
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
