=== Field Calculators by Honest Little Apps ===
Requires at least: 5.8
Requires PHP: 7.4
Stable tag: 1.0.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/old-licenses/gpl-2.0.html

Publish any of 49 small calculators with a worked example, editable inputs and an optional related iPhone app link.

== Installation ==

1. In WordPress, open Plugins → Add New Plugin → Upload Plugin and select field-calculators.zip, then activate it. You can also put the field-calculators folder in wp-content/plugins and activate it there.
2. In Tools → Field Calculators, select a calculator. Two independent, initially unchecked boxes let you include its related App Store link or a link to the standalone calculator. Choose Show shortcode.
3. Paste the shortcode into a Shortcode block on a page or post. Use Preview to check the result and publish when ready. The site must support custom plugins.

== Examples ==

[field_calculator app="dinnerhandy"]
Show a baking-dish capacity calculator with a worked example. The default shortcode renders zero external links.

[field_calculator app="earncheck" app_link="yes"]
Include the related App Store link on the commute-adjusted hourly rate calculator. The standalone website link stays off.

[field_calculator app="blip" source_link="yes"]
Include a link to the standalone family call calculator. Add app_link="yes" as a separate attribute if you also want the App Store recommendation.

Each instance works independently, including two on the same page. The tool picker lists every accepted app slug. Visitors without JavaScript can still read the worked example and its inputs. They can also open the standalone calculator when its link has been enabled by the publisher.

== Hosting, external links and privacy ==

Calculations and input validation run on the reader's device. The model data, JavaScript and CSS are supplied in this plugin and served from the publisher's WordPress installation. Opening the calculator controls sends no inputs to Honest Little Apps. The plugin sets no cookies, writes no database records, sends no analytics and makes no external API calls.

Both outbound links are disabled by default. When enabled, the full-calculator link opens a standalone page hosted on GitHub Pages after the visitor chooses it. The optional store link opens Apple's App Store with the fixed campaign tag wp-field-tool. Neither link contains the reader's calculator inputs or the publisher's identity. Prices and availability are shown by Apple for each storefront.

== License ==

Copyright 2026 Honest Little Apps. This program is free software. You may redistribute it and/or modify it under the terms of the GNU General Public License as published by the Free Software Foundation, either version 2 of the License, or (at your option) any later version. This program is distributed without any warranty. The complete license is included in LICENSE.txt.
