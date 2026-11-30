<?php
/**
 * Plugin Name: Field Calculators by Honest Little Apps
 * Description: Publish a local interactive calculator with a worked example and an optional companion app link.
 * Version: 1.0.0
 * Requires at least: 5.8
 * Requires PHP: 7.4
 * Author: Honest Little Apps
 * License: GPL-2.0-or-later
 * License URI: https://www.gnu.org/licenses/old-licenses/gpl-2.0.html
 * Text Domain: hla-field-calculators
 */

defined( 'ABSPATH' ) || exit;

function hla_fc_catalog() {
	static $catalog = null;
	if ( null === $catalog ) {
		$catalog = json_decode( file_get_contents( __DIR__ . '/models.json' ), true );
		$catalog = is_array( $catalog ) ? $catalog : array();
	}
	return $catalog;
}

function hla_fc_singular_unit( $unit ) {
	static $irregular = array( 'people' => 'person', 'deliveries' => 'delivery', 'entries' => 'entry', 'passes' => 'pass', 'words/min' => 'word/min' );
	static $regular = array(
		'attempts', 'calls', 'cards', 'cars', 'checks', 'coins', 'columns', 'counts', 'currency units', 'days', 'details',
		'gates', 'households', 'items', 'keys', 'legs', 'letters', 'months', 'names', 'pages', 'pairs', 'pictures',
		'plates', 'plays', 'points', 'positions', 'prints', 'questions', 'records', 'requests', 'seats', 'seconds',
		'sections', 'sessions', 'spots', 'stacks', 'steps', 'stops', 'swings', 'tables', 'tiles', 'units', 'verses', 'words',
	);
	if ( isset( $irregular[ $unit ] ) ) {
		return $irregular[ $unit ];
	}
	return in_array( $unit, $regular, true ) ? substr( $unit, 0, -1 ) : $unit;
}

function hla_fc_format( $value, $unit ) {
	if ( 1.0 === abs( (float) $value ) ) {
		$unit = hla_fc_singular_unit( $unit );
	}
	$decimals = strlen( rtrim( substr( sprintf( '%.3F', (float) $value ), -3 ), '0' ) );
	if ( '$/hour' === $unit ) {
		return '$' . number_format_i18n( $value, 2 ) . '/hour';
	}
	$number = number_format_i18n( $value, $decimals );
	if ( '#' === $unit ) {
		return '#' . $number;
	}
	return '%' === $unit ? $number . '%' : trim( $number . ' ' . $unit );
}

function hla_fc_shortcode( $attributes ) {
	$settings = shortcode_atts( array( 'app' => '', 'app_link' => 'no', 'source_link' => 'no' ), $attributes, 'field_calculator' );
	$catalog = hla_fc_catalog();
	$slug = $settings['app'];
	if ( ! is_string( $slug ) || ! isset( $catalog[ $slug ] ) ) {
		return current_user_can( 'edit_posts' ) ? '<p>' . esc_html__( 'Choose an app in Tools → Field Calculators and copy its shortcode.', 'hla-field-calculators' ) . '</p>' : '';
	}
	$m = $catalog[ $slug ];
	$store = add_query_arg( array( 'pt' => '129123876', 'ct' => 'wp-field-tool', 'mt' => '8' ), 'https://apps.apple.com/app/id' . $m['id'] );
	$show_app = 'yes' === $settings['app_link'];
	$uid = wp_unique_id( 'hla-fc-' );
	$feed = is_feed();
	ob_start();
	if ( ! $feed ) {
		wp_register_style( 'hla-field-calculators', plugins_url( 'calculator.css', __FILE__ ), array(), '1.0.0' );
		wp_print_styles( array( 'hla-field-calculators' ) );
		wp_enqueue_script( 'hla-field-calculators', plugins_url( 'calculator.js', __FILE__ ), array(), '1.0.0', true );
	}
	?>
	<section class="hla-fc" aria-labelledby="<?php echo esc_attr( $uid ); ?>-title">
		<h3 id="<?php echo esc_attr( $uid ); ?>-title"><?php echo esc_html( $m['title'] ); ?></h3>
		<p><?php echo esc_html( $m['intro'] ); ?></p>
		<div class="hla-fc-example">
			<strong><?php esc_html_e( 'Worked example', 'hla-field-calculators' ); ?></strong>
			<dl><?php foreach ( $m['labels'] as $i => $label ) : ?>
				<div><dt><?php echo esc_html( $label ); ?></dt><dd><?php echo esc_html( hla_fc_format( $m['defaults'][ $i ], $m['units'][ $i ] ) ); ?></dd></div>
			<?php endforeach; ?></dl>
			<p><?php echo esc_html( $m['resultLabel'] ); ?> <strong><?php echo esc_html( hla_fc_format( $m['example'], $m['resultUnit'] ) ); ?></strong></p>
		</div>
		<?php if ( ! $feed ) : ?>
		<details class="hla-fc-inputs" hidden data-tree="<?php echo esc_attr( wp_json_encode( $m['tree'] ) ); ?>" data-unit="<?php echo esc_attr( $m['resultUnit'] ); ?>" data-singular-unit="<?php echo esc_attr( hla_fc_singular_unit( $m['resultUnit'] ) ); ?>">
			<summary><?php esc_html_e( 'Try your own numbers', 'hla-field-calculators' ); ?></summary>
			<?php foreach ( $m['labels'] as $i => $label ) : ?>
			<label><?php echo esc_html( $label ); ?> <span>(<?php echo esc_html( $m['units'][ $i ] ); ?>)</span>
				<input type="number" step="1" required min="<?php echo esc_attr( $m['limits'][ $i ][0] ); ?>" max="<?php echo esc_attr( $m['limits'][ $i ][1] ); ?>" value="<?php echo esc_attr( $m['defaults'][ $i ] ); ?>">
			</label>
			<?php endforeach; ?>
			<p class="hla-fc-value"><span><?php echo esc_html( $m['resultLabel'] ); ?></span> <output aria-live="polite" aria-atomic="true"><?php echo esc_html( hla_fc_format( $m['example'], $m['resultUnit'] ) ); ?></output></p>
		</details>
		<?php endif; ?>
		<?php if ( 'yes' === $settings['source_link'] ) : ?>
		<p class="hla-fc-more"><a href="<?php echo esc_url( $m['url'] ); ?>"><?php esc_html_e( 'Open the full calculator', 'hla-field-calculators' ); ?></a></p>
		<?php endif; ?>
		<?php if ( $show_app ) : ?>
		<p class="hla-fc-bridge"><?php echo esc_html( $m['bridge'] ); ?> <a href="<?php echo esc_url( $store ); ?>"><?php echo esc_html( sprintf( __( 'See %s on the App Store', 'hla-field-calculators' ), $m['app'] ) ); ?></a></p>
		<?php endif; ?>
	</section>
	<?php
	return ob_get_clean();
}
add_shortcode( 'field_calculator', 'hla_fc_shortcode' );

function hla_fc_register_tools_page() {
	add_management_page( 'Field Calculators', 'Field Calculators', 'edit_posts', 'hla-field-calculators', 'hla_fc_tools_page' );
}
add_action( 'admin_menu', 'hla_fc_register_tools_page' );

function hla_fc_tools_page() {
	if ( ! current_user_can( 'edit_posts' ) ) {
		return;
	}
	$catalog = hla_fc_catalog();
	if ( ! $catalog ) {
		return;
	}
	$chosen = isset( $_GET['calculator'] ) && is_string( $_GET['calculator'] ) ? wp_unslash( $_GET['calculator'] ) : 'dinnerhandy';
	if ( ! isset( $catalog[ $chosen ] ) ) {
		$chosen = 'dinnerhandy';
	}
	$show_app = isset( $_GET['show_app'] ) && '1' === $_GET['show_app'];
	$show_source = isset( $_GET['show_source'] ) && '1' === $_GET['show_source'];
	$model = $catalog[ $chosen ];
	uasort( $catalog, static function ( $a, $b ) { return strcasecmp( $a['app'], $b['app'] ); } );
	$shortcode = '[field_calculator app="' . $chosen . '"' . ( $show_app ? ' app_link="yes"' : '' ) . ( $show_source ? ' source_link="yes"' : '' ) . ']';
	?>
	<div class="wrap"><h1>Field Calculators</h1>
		<p>Choose a calculator and copy the shortcode into a Shortcode block in any post or page.</p>
		<form method="get" action="<?php echo esc_url( admin_url( 'tools.php' ) ); ?>">
			<input type="hidden" name="page" value="hla-field-calculators">
			<p><label for="hla-fc-picker"><strong>Calculator</strong></label><br><select id="hla-fc-picker" name="calculator">
			<?php foreach ( $catalog as $slug => $choice ) : ?><option value="<?php echo esc_attr( $slug ); ?>" <?php selected( $chosen, $slug ); ?>><?php echo esc_html( $choice['app'] . ' — ' . $choice['title'] ); ?></option><?php endforeach; ?>
			</select></p>
			<p><label><input type="checkbox" name="show_app" value="1" <?php checked( $show_app ); ?>> Include a related App Store link after the calculator</label></p>
			<p><label><input type="checkbox" name="show_source" value="1" <?php checked( $show_source ); ?>> Include a link to the full calculator on Honest Little Apps’ website</label></p>
			<?php submit_button( 'Show shortcode', 'secondary' ); ?>
		</form>
		<h2><?php echo esc_html( $model['title'] ); ?></h2><p><?php echo esc_html( $model['intro'] ); ?></p>
		<p><label for="hla-fc-shortcode"><strong>Shortcode</strong></label><br><input class="large-text code" id="hla-fc-shortcode" type="text" readonly value="<?php echo esc_attr( $shortcode ); ?>"></p>
		<p>Calculations run on the reader’s device. The optional Apple link carries the publisher campaign name <code>wp-field-tool</code>.</p>
	</div>
	<?php
}
