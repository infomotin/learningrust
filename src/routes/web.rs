use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::http::middleware::PreventRequestForgery;
use laravel::prelude::*;
use laravel::routing::resource;

use crate::http::handlers::{
    api_learning_items, authentication, dashboard, demo_runs, learning_item_completions,
    learning_items, roles, tenants,
};

pub fn routes(route: &mut Router) {
    route.get("/", async || Redirect::to("/dashboard"));

    route
        .middleware(RedirectIfAuthenticated)
        .group(|route| {
            route.get("/login", authentication::show_login);
            route.post("/login", authentication::login);
        });

    route.middleware(Authenticate).group(|route| {
        route.get("/dashboard", dashboard::show);
        route.post("/logout", authentication::logout);
        route.get("/roles", roles::index);
        route.post("/tenant/switch", tenants::switch);
        route.post("/demo/run", demo_runs::store);

        resource!(learning_items);
        route.post(
            "/learning-items/{learning_item}/completion",
            learning_item_completions::store,
        );

        route.prefix("/api").group(|route| {
            route.get("/learning-items", api_learning_items::index);
            route.post("/learning-items", api_learning_items::store);
            route.get("/learning-items/{learning_item}", api_learning_items::show);
            route.put("/learning-items/{learning_item}", api_learning_items::update);
            route.patch("/learning-items/{learning_item}", api_learning_items::update);
            route.delete("/learning-items/{learning_item}", api_learning_items::destroy);
        });
    });

    route
        .fallback(async || laravel::abort(404))
        .without_middleware::<PreventRequestForgery>();
}
