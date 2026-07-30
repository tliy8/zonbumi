<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class SetLocale
{
	/**
	 * Handle an incoming request.
	 *
	 * @param  \Illuminate\Http\Request  $request
	 * @param  \Closure  $next
	 * @return mixed
	 */
	public function handle(Request $request, Closure $next)
	{
		$locale = null;

		if (env('SHOP_MULTILOCALE') && ($requestLocale = $request->segment(1)) !== null
			&& preg_match('/^[a-zA-Z]{2}(\_[a-zA-Z]{2})?$/', $requestLocale)
		) {
			$locale = $requestLocale;
		} elseif ($request->session()->has('locale')) {
			$locale = $request->session()->get('locale');
		}

		if (! $locale) {
			$locale = config('app.locale', 'zh_CN');
		}

		app()->setLocale($locale);

		return $next($request);
	}
}
