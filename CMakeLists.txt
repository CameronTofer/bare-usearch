cmake_minimum_required(VERSION 3.25)

find_package(cmake-bare REQUIRED PATHS node_modules/cmake-bare)
find_package(cmake-napi REQUIRED PATHS node_modules/cmake-napi)

project(bare_usearch C CXX)

# usearch requires C++ exceptions - remove -fno-exceptions if present
string(REPLACE "-fno-exceptions" "" CMAKE_CXX_FLAGS "${CMAKE_CXX_FLAGS}")
set(CMAKE_CXX_FLAGS "${CMAKE_CXX_FLAGS} -fexceptions")

# Remove NDEBUG to avoid noexcept declarations that conflict with exception handling
string(REPLACE "-DNDEBUG" "" CMAKE_CXX_FLAGS_RELEASE "${CMAKE_CXX_FLAGS_RELEASE}")

set(usearch_sources
  binding.c
  vendor/usearch/c/lib.cpp
  usearch_wrapper.cpp
)

set(usearch_includes
  vendor/usearch/include
  vendor/usearch/c
  vendor/usearch/fp16/include
)

set(usearch_defines
  USEARCH_USE_OPENMP=0
  USEARCH_USE_SIMSIMD=0
  USEARCH_USE_FP16LIB=1
  USEARCH_CAN_COMPILE_FP16=0
  USEARCH_CAN_COMPILE_FLOAT16=0
  USEARCH_CAN_COMPILE_BF16=0
  USEARCH_CAN_COMPILE_BFLOAT16=0
)

# Create the Bare addon
add_bare_module(bare_usearch_bare)

target_sources(${bare_usearch_bare} PRIVATE ${usearch_sources})
target_include_directories(${bare_usearch_bare} PRIVATE ${usearch_includes})
target_compile_definitions(${bare_usearch_bare} PRIVATE ${usearch_defines})
set_target_properties(${bare_usearch_bare} PROPERTIES
  CXX_STANDARD 11
  CXX_STANDARD_REQUIRED ON
)
target_compile_options(${bare_usearch_bare} PRIVATE $<$<COMPILE_LANGUAGE:CXX>:-fexceptions>)

# Create the Node.js NAPI addon
add_napi_module(bare_usearch_node)

target_sources(${bare_usearch_node} PRIVATE ${usearch_sources})
target_compile_definitions(${bare_usearch_node} PRIVATE
  ${usearch_defines}
  NAPI_VERSION=9
)
target_include_directories(${bare_usearch_node} PRIVATE ${usearch_includes})
set_target_properties(${bare_usearch_node} PROPERTIES
  CXX_STANDARD 11
  CXX_STANDARD_REQUIRED ON
)
target_compile_options(${bare_usearch_node} PRIVATE $<$<COMPILE_LANGUAGE:CXX>:-fexceptions>)

resolve_node_module(bare-compat-napi compat)

target_include_directories(
  ${bare_usearch_node}
  PRIVATE
    "${compat}/include"
)
