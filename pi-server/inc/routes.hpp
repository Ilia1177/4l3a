#ifndef ROUTES_HPP
#define ROUTES_HPP

#include "MinitelController.hpp"
#include "httplib.h"

void registerRoutes(httplib::Server& srv, MinitelController& controller);

#endif  // ROUTES_HPP
