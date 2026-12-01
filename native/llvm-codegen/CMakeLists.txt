cmake_minimum_required(VERSION 3.24)

set(JS_RUST_PACKAGE_VERSION "0.0.0-dev" CACHE STRING
    "js-rust npm package version reported by the helper protocol")
set(JS_RUST_DEFAULT_TARGET "arm64-apple-macosx14.0.0" CACHE STRING
    "Default target reported by the helper protocol")
set(JS_RUST_DEFAULT_DATA_LAYOUT
    "e-m:o-p270:32:32-p271:32:32-p272:64:64-i64:64-i128:128-n32:64-S128-Fn32"
    CACHE STRING "Data layout for JS_RUST_DEFAULT_TARGET")
set(JS_RUST_TARGET_BACKENDS "AArch64" CACHE STRING
    "Semicolon-separated LLVM target backends compiled into the helper")
set(JS_RUST_ALLOWED_TARGETS "arm64-apple-macosx14.0.0" CACHE STRING
    "Comma-separated target triples accepted by this helper")
set(JS_RUST_HELPER_ARCH "arm64" CACHE STRING
    "macOS architecture of the helper executable")
# LLVM's official Linux archives use the host libstdc++ and glibc ABIs. The
# musl package therefore ships this process-isolated helper as a fully static
# host executable; its configured output targets and runtime pack remain musl.
option(JS_RUST_MUSL_BUILD "Configure the Linux musl helper package" OFF)

# These must be cache variables before project() enables the Apple toolchain.
# A target property named OSX_DEPLOYMENT_TARGET is not recognized by CMake and
# silently leaves the executable at the build host/SDK's deployment version.
if(APPLE)
  set(CMAKE_OSX_ARCHITECTURES "${JS_RUST_HELPER_ARCH}" CACHE STRING
      "Architectures for the macOS helper" FORCE)
  # Homebrew's pinned LLVM 22 bottle is built for macOS 15. The helper must
  # tell the truth about that host requirement; the objects it emits retain
  # their separate arm64-apple-macosx14.0.0 deployment target.
  set(CMAKE_OSX_DEPLOYMENT_TARGET "15.0" CACHE STRING
      "Minimum macOS version for the packaged helper" FORCE)
endif()

project(js_rust_llvm_codegen LANGUAGES C CXX)

if(CMAKE_C_COMPILER_TARGET MATCHES "linux-musl")
  set(JS_RUST_MUSL_BUILD ON)
endif()

# Official LLVM binary distributions retain zstd as an imported dependency in
# LLVMSupport. Resolve it before loading LLVM's exported targets so CMake never
# leaves an unresolved `zstd::libzstd_static` edge on Linux or Windows.
find_package(zstd CONFIG QUIET)

# LLVM's Linux archives retain ZLIB and zstd target edges in LLVMSupport. The
# musl package flattens that imported graph below and appends portable library
# names explicitly, so use interface placeholders instead of embedding host
# library paths in the flattened graph.
if(JS_RUST_MUSL_BUILD AND NOT TARGET ZLIB::ZLIB)
  add_library(ZLIB::ZLIB INTERFACE IMPORTED)
endif()
if(JS_RUST_MUSL_BUILD AND NOT TARGET zstd::libzstd_static)
  add_library(zstd::libzstd_static INTERFACE IMPORTED)
endif()
if(JS_RUST_MUSL_BUILD AND NOT TARGET zstd::libzstd_shared)
  add_library(zstd::libzstd_shared INTERFACE IMPORTED)
endif()

find_package(LLVM 22.1.8 EXACT REQUIRED CONFIG)

# LLVM's exported Support target names zstd's shared target even when the
# selected LLVM components are static. The npm sidecar must not retain a
# Homebrew zstd dylib dependency.
if(TARGET zstd::libzstd_shared AND TARGET zstd::libzstd_static)
  get_target_property(JS_RUST_ZSTD_STATIC zstd::libzstd_static IMPORTED_LOCATION_RELEASE)
  if(NOT JS_RUST_ZSTD_STATIC)
    get_target_property(JS_RUST_ZSTD_STATIC zstd::libzstd_static IMPORTED_LOCATION)
  endif()
  if(JS_RUST_ZSTD_STATIC)
    set_target_properties(zstd::libzstd_shared PROPERTIES
      IMPORTED_LOCATION "${JS_RUST_ZSTD_STATIC}"
      IMPORTED_LOCATION_RELEASE "${JS_RUST_ZSTD_STATIC}"
    )
  endif()
endif()

add_executable(js-rust-llvm-codegen
  src/diagnostics.cpp
  src/emit.cpp
  src/main.cpp
  src/target.cpp
)

target_compile_features(js-rust-llvm-codegen PRIVATE cxx_std_17)
target_include_directories(js-rust-llvm-codegen PRIVATE ${LLVM_INCLUDE_DIRS})
target_compile_definitions(js-rust-llvm-codegen PRIVATE
  ${LLVM_DEFINITIONS}
  JS_RUST_PACKAGE_VERSION="${JS_RUST_PACKAGE_VERSION}"
)
# The official Linux and Windows LLVM archives are commonly built with RTTI
# disabled. Mixing RTTI modes turns otherwise ordinary virtual typeinfo into
# an unresolved link symbol when the helper links those static components.
if(NOT LLVM_ENABLE_RTTI)
  if(MSVC)
    target_compile_options(js-rust-llvm-codegen PRIVATE /GR-)
  else()
    target_compile_options(js-rust-llvm-codegen PRIVATE -fno-rtti)
  endif()
endif()

foreach(JS_RUST_TARGET_BACKEND IN LISTS JS_RUST_TARGET_BACKENDS)
  if(JS_RUST_TARGET_BACKEND STREQUAL "AArch64")
    list(APPEND JS_RUST_LLVM_TARGET_LIBS AArch64CodeGen)
    target_compile_definitions(js-rust-llvm-codegen PRIVATE JS_RUST_ENABLE_AARCH64=1)
  elseif(JS_RUST_TARGET_BACKEND STREQUAL "X86")
    list(APPEND JS_RUST_LLVM_TARGET_LIBS X86CodeGen)
    target_compile_definitions(js-rust-llvm-codegen PRIVATE JS_RUST_ENABLE_X86=1)
  elseif(JS_RUST_TARGET_BACKEND STREQUAL "WebAssembly")
    list(APPEND JS_RUST_LLVM_TARGET_LIBS WebAssemblyCodeGen)
    target_compile_definitions(js-rust-llvm-codegen PRIVATE JS_RUST_ENABLE_WEBASSEMBLY=1)
  else()
    message(FATAL_ERROR "unsupported JS_RUST_TARGET_BACKENDS entry: ${JS_RUST_TARGET_BACKEND}")
  endif()
endforeach()

# The WebAssembly target machine emits either an object or final wasm module,
# but LLVM's normal `CodeGen` component remains the shared driver interface.
# Keep the backend list canonical in the protocol rather than relying on the
# host's installed LLVM target registry.

string(REPLACE ";" "," JS_RUST_TARGET_BACKENDS_JSON "${JS_RUST_TARGET_BACKENDS}")
target_compile_definitions(js-rust-llvm-codegen PRIVATE
  JS_RUST_DEFAULT_TARGET="${JS_RUST_DEFAULT_TARGET}"
  JS_RUST_DEFAULT_DATA_LAYOUT="${JS_RUST_DEFAULT_DATA_LAYOUT}"
  JS_RUST_TARGET_BACKENDS="${JS_RUST_TARGET_BACKENDS_JSON}"
  JS_RUST_ALLOWED_TARGETS="${JS_RUST_ALLOWED_TARGETS}"
)

if(JS_RUST_MUSL_BUILD)
  # CMake's imported LLVM targets carry transitive archive interfaces that
  # duplicate most of this large static graph. Flatten it to one absolute
  # archive path per target for the resource-constrained musl release link.
  function(js_rust_collect_llvm_target target)
    get_property(seen GLOBAL PROPERTY JS_RUST_LLVM_LINK_SEEN)
    if(target IN_LIST seen)
      return()
    endif()
    set_property(GLOBAL APPEND PROPERTY JS_RUST_LLVM_LINK_SEEN "${target}")

    get_target_property(dependencies "${target}" INTERFACE_LINK_LIBRARIES)
    if(dependencies AND NOT dependencies MATCHES "-NOTFOUND$")
      foreach(dependency IN LISTS dependencies)
        if(dependency MATCHES "^\\$<")
          continue()
        elseif(TARGET "${dependency}")
          js_rust_collect_llvm_target("${dependency}")
        elseif(NOT dependency STREQUAL "optimized" AND NOT dependency STREQUAL "debug")
          set_property(GLOBAL APPEND PROPERTY JS_RUST_LLVM_LINK_SYSTEM_LIBS "${dependency}")
        endif()
      endforeach()
    endif()

    # Static linkers need each dependent archive before the archives that
    # satisfy it. Appending after the recursive walk gives post-order; the
    # final reversal below turns the diamond graph into dependent-first order.
    get_target_property(location "${target}" IMPORTED_LOCATION_RELEASE)
    if(NOT location OR location MATCHES "-NOTFOUND$")
      get_target_property(location "${target}" IMPORTED_LOCATION)
    endif()
    if(location AND NOT location MATCHES "-NOTFOUND$")
      set_property(GLOBAL APPEND PROPERTY JS_RUST_LLVM_LINK_LIBS "${location}")
    endif()
  endfunction()

  set(JS_RUST_LLVM_LINK_ROOTS ${JS_RUST_LLVM_TARGET_LIBS} IRReader Passes)
  foreach(component IN LISTS JS_RUST_LLVM_LINK_ROOTS)
    if(TARGET "LLVM${component}")
      js_rust_collect_llvm_target("LLVM${component}")
    elseif(TARGET "${component}")
      js_rust_collect_llvm_target("${component}")
    endif()
  endforeach()
  get_property(JS_RUST_LLVM_LIBS GLOBAL PROPERTY JS_RUST_LLVM_LINK_LIBS)
  get_property(JS_RUST_LLVM_SYSTEM_LIBS GLOBAL PROPERTY JS_RUST_LLVM_LINK_SYSTEM_LIBS)
  list(REMOVE_DUPLICATES JS_RUST_LLVM_LIBS)
  list(REVERSE JS_RUST_LLVM_LIBS)
  list(REMOVE_DUPLICATES JS_RUST_LLVM_SYSTEM_LIBS)
  list(APPEND JS_RUST_LLVM_SYSTEM_LIBS z zstd)
else()
  llvm_map_components_to_libnames(JS_RUST_LLVM_LIBS
    ${JS_RUST_LLVM_TARGET_LIBS}
    CodeGen
    Core
    Coroutines
    IRReader
    Passes
    Support
    Target
  )
  list(REMOVE_DUPLICATES JS_RUST_LLVM_LIBS)
endif()
target_link_libraries(js-rust-llvm-codegen PRIVATE ${JS_RUST_LLVM_LIBS} ${JS_RUST_LLVM_SYSTEM_LIBS})

if(APPLE)
  # Homebrew's static LLVM archives contain broad component object files.
  # Export only the process entry point so archive-global LLVM symbols do not
  # become roots, then discard functions/data the small helper protocol cannot
  # reach. This also keeps the result stable across LLVM bottle layouts whose
  # static archives expose different sets of global symbols.
  target_link_options(js-rust-llvm-codegen PRIVATE
    "LINKER:-exported_symbol,_main"
    "LINKER:-dead_strip"
    # Homebrew's unversioned LLVM 22 bottle adds Z3 as an unconditional
    # transitive dylib even though this helper never reaches the solver. Drop
    # unused dylibs so the npm sidecar remains runnable without Homebrew.
    "LINKER:-dead_strip_dylibs"
  )
endif()
