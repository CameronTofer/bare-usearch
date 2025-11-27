cmake_minimum_required(VERSION 3.25)
project(bare_usearch C CXX)

find_package(cmake-bare REQUIRED PATHS node_modules/cmake-bare)

# usearch requires C++ exceptions - remove -fno-exceptions if present
string(REPLACE "-fno-exceptions" "" CMAKE_CXX_FLAGS "${CMAKE_CXX_FLAGS}")
set(CMAKE_CXX_FLAGS "${CMAKE_CXX_FLAGS} -fexceptions")

add_bare_module(usearch)
target_sources(${usearch} PRIVATE
  binding.c
  vendor/usearch/c/lib.cpp
  usearch_wrapper.cpp
)
target_include_directories(${usearch} PRIVATE
  vendor/usearch/include
  vendor/usearch/c
  vendor/usearch/fp16/include
)
target_compile_definitions(${usearch} PRIVATE
  USEARCH_USE_OPENMP=0
  USEARCH_USE_SIMSIMD=0
  USEARCH_USE_FP16LIB=1
  USEARCH_CAN_COMPILE_FP16=0
  USEARCH_CAN_COMPILE_FLOAT16=0
  USEARCH_CAN_COMPILE_BF16=0
  USEARCH_CAN_COMPILE_BFLOAT16=0
)
# Remove NDEBUG to avoid noexcept declarations that conflict with exception handling
string(REPLACE "-DNDEBUG" "" CMAKE_CXX_FLAGS_RELEASE "${CMAKE_CXX_FLAGS_RELEASE}")
set_target_properties(${usearch} PROPERTIES
  CXX_STANDARD 11
  CXX_STANDARD_REQUIRED ON
)

# Enable C++ exceptions (usearch requires them) - must be AFTER bare module is created
# to override the -fno-exceptions from the toolchain
target_compile_options(${usearch} PRIVATE $<$<COMPILE_LANGUAGE:CXX>:-fexceptions>)
