<?php

namespace Tests\Feature;

use Tests\TestCase;

class LocalImageRouteTest extends TestCase
{
    public function test_it_serves_a_file_from_the_public_storage_directory(): void
    {
        $relativePath = 'demo/test-image.png';
        $absolutePath = storage_path('app/public/' . $relativePath);
        $directory = dirname($absolutePath);

        if (!is_dir($directory)) {
            mkdir($directory, 0777, true);
        }

        $pngContent = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACklEQVR4nGMAAQABAA0ABwA5iQAAAAAElFTkSuQmCC');
        file_put_contents($absolutePath, $pngContent);

        $response = $this->get('/images/' . $relativePath);

        $response->assertOk();
        $response->assertHeader('Content-Type', 'image/png');
        $response->assertSee('');

        @unlink($absolutePath);
        @rmdir($directory);
    }
}
