use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("learning_items", |table| {
            table.id();
            table.foreign_id("tenant_id").constrained().cascade_on_delete();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.string("title");
            table.string("slug").unique();
            table.text("summary").nullable();
            table.string("status").default("planned");
            table.integer("points").default(0);
            table.string("processing_status").default("pending");
            table.timestamp("completed_at").nullable();
            table.timestamps();

            table.index(["tenant_id", "status"]);
            table.index(["tenant_id", "updated_at"]);
            table.index(["user_id", "updated_at"]);
        })
        .await
}
