#include "routes.hpp"

#include <atomic>
#include <cstdint>
#include <sstream>

extern std::atomic<uint64_t> g_visit_count;

void registerRoutes(httplib::Server& srv, MinitelController& controller) {
    // Single pre-routing hook for every request.
    srv.set_pre_routing_handler([](const httplib::Request&, httplib::Response&) {
        g_visit_count.fetch_add(1, std::memory_order_relaxed);
        return httplib::Server::HandlerResponse::Unhandled;
    });

    // Status endpoint with visit counter
    srv.Get("/api/status", [](const httplib::Request&, httplib::Response& res) {
        std::ostringstream json;
        json << "{\"status\":\"ok\",\"visits\":" << g_visit_count.load() << "}";
        res.set_content(json.str(), "application/json");
    });

    controller.registerRoutes(srv);
}
