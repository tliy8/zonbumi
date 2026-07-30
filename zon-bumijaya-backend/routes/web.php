<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| contains the "web" middleware group. Now create something great!
|
*/

if (app()->environment('local') && config('app.debug')) {
    \Illuminate\Support\Facades\DB::listen(function ($query) {
        file_put_contents(storage_path('logs/queries.log'), $query->sql . ' [' . implode(', ', $query->bindings) . "]\n", FILE_APPEND);
    });
}

Route::get('/', function () {
    return view('welcome');
});

Route::get('/ready', function() {
    return 'OK';
});

Route::get('/images/{path}', function (string $path) {
    $fullPath = storage_path('app/public/' . ltrim($path, '/'));

    if (!is_file($fullPath) || !is_readable($fullPath)) {
        abort(404);
    }

    return response()->file($fullPath);
})->where('path', '.*');

Route::post('/locale/switch', function (\Illuminate\Http\Request $request) {
    $locale = $request->input('locale');

    if (in_array($locale, ['en', 'zh_CN', 'zh'], true)) {
        $request->session()->put('locale', $locale);
    }

    return redirect()->back();
})->name('locale.switch');

require __DIR__.'/auth.php';