// Wrapper that catches C++ exceptions and converts to C error strings
// This prevents exceptions from escaping into the Bare runtime (compiled with -fno-exceptions)

#include <cstring>
#include <cstdlib>
#include <exception>

extern "C" {
#include "usearch.h"
}

// Thread-local buffer for error messages
static thread_local char error_buffer[256];

static const char* capture_exception() {
    try {
        throw; // rethrow current exception
    } catch (const std::exception& e) {
        std::strncpy(error_buffer, e.what(), sizeof(error_buffer) - 1);
        error_buffer[sizeof(error_buffer) - 1] = '\0';
        return error_buffer;
    } catch (...) {
        return "Unknown C++ exception";
    }
}

// Wrapped versions of usearch functions that catch exceptions

extern "C" {

USEARCH_EXPORT usearch_index_t usearch_init_safe(usearch_init_options_t* options, usearch_error_t* error) {
    try {
        return usearch_init(options, error);
    } catch (...) {
        *error = capture_exception();
        return nullptr;
    }
}

USEARCH_EXPORT void usearch_free_safe(usearch_index_t index, usearch_error_t* error) {
    try {
        usearch_free(index, error);
    } catch (...) {
        *error = capture_exception();
    }
}

USEARCH_EXPORT size_t usearch_size_safe(usearch_index_t index, usearch_error_t* error) {
    try {
        return usearch_size(index, error);
    } catch (...) {
        *error = capture_exception();
        return 0;
    }
}

USEARCH_EXPORT size_t usearch_capacity_safe(usearch_index_t index, usearch_error_t* error) {
    try {
        return usearch_capacity(index, error);
    } catch (...) {
        *error = capture_exception();
        return 0;
    }
}

USEARCH_EXPORT size_t usearch_dimensions_safe(usearch_index_t index, usearch_error_t* error) {
    try {
        return usearch_dimensions(index, error);
    } catch (...) {
        *error = capture_exception();
        return 0;
    }
}

USEARCH_EXPORT void usearch_reserve_safe(usearch_index_t index, size_t capacity, usearch_error_t* error) {
    try {
        usearch_reserve(index, capacity, error);
    } catch (...) {
        *error = capture_exception();
    }
}

USEARCH_EXPORT void usearch_add_safe(usearch_index_t index, usearch_key_t key, void const* vector, 
                                      usearch_scalar_kind_t kind, usearch_error_t* error) {
    try {
        usearch_add(index, key, vector, kind, error);
    } catch (...) {
        *error = capture_exception();
    }
}

USEARCH_EXPORT size_t usearch_search_safe(usearch_index_t index, void const* query, usearch_scalar_kind_t kind,
                                           size_t count, usearch_key_t* keys, usearch_distance_t* distances,
                                           usearch_error_t* error) {
    try {
        return usearch_search(index, query, kind, count, keys, distances, error);
    } catch (...) {
        *error = capture_exception();
        return 0;
    }
}

USEARCH_EXPORT size_t usearch_remove_safe(usearch_index_t index, usearch_key_t key, usearch_error_t* error) {
    try {
        return usearch_remove(index, key, error);
    } catch (...) {
        *error = capture_exception();
        return 0;
    }
}

USEARCH_EXPORT bool usearch_contains_safe(usearch_index_t index, usearch_key_t key, usearch_error_t* error) {
    try {
        return usearch_contains(index, key, error);
    } catch (...) {
        *error = capture_exception();
        return false;
    }
}

USEARCH_EXPORT size_t usearch_get_safe(usearch_index_t index, usearch_key_t key, size_t count,
                                        void* vector, usearch_scalar_kind_t kind, usearch_error_t* error) {
    try {
        return usearch_get(index, key, count, vector, kind, error);
    } catch (...) {
        *error = capture_exception();
        return 0;
    }
}

USEARCH_EXPORT void usearch_save_safe(usearch_index_t index, char const* path, usearch_error_t* error) {
    try {
        usearch_save(index, path, error);
    } catch (...) {
        *error = capture_exception();
    }
}

USEARCH_EXPORT void usearch_load_safe(usearch_index_t index, char const* path, usearch_error_t* error) {
    try {
        usearch_load(index, path, error);
    } catch (...) {
        *error = capture_exception();
    }
}

USEARCH_EXPORT void usearch_view_safe(usearch_index_t index, char const* path, usearch_error_t* error) {
    try {
        usearch_view(index, path, error);
    } catch (...) {
        *error = capture_exception();
    }
}

USEARCH_EXPORT void usearch_clear_safe(usearch_index_t index, usearch_error_t* error) {
    try {
        usearch_clear(index, error);
    } catch (...) {
        *error = capture_exception();
    }
}

} // extern "C"

