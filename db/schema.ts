import { sqliteTable,text,integer } from "drizzle-orm/sqlite-core"
export const inquiries=sqliteTable('inquiries',{
 id: integer('id').primaryKey(),
 name:text('name').notNull(),email:text('email').notNull(),message:text('message').notNull(),
 receivedAt:integer('received_at').notNull()
})
