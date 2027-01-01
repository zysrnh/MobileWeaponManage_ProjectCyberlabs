<?php

namespace Tests\Feature;

use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    public function test_guests_reach_the_login_page_from_the_home_url(): void
    {
        $this->get('/')->assertRedirectToRoute('login');

        $this->withoutVite()->get(route('login'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page->component('Auth/Login'));
    }
}
