<?php
	add_action('after_setup_theme', function(){
		function get_child_folder_contents($folder_path) {
			return scandir(get_stylesheet_directory() . '/' . $folder_path);
		}

		$folder_path = 'functions';
		$folder_contents = get_child_folder_contents($folder_path);

		$ignore_files = [
			// '_migrations.php',
			// 'admin-columns.php',
			// // 'child-theme.php',
			// // 'init.php',
			// 'judges.php',
			// 'login.php',
			// 'nav.php',
			// 'playlists.php',
			// // 'post-types.php',
			// 'scores.php',
			// // 'videos.php',
			
		];

		foreach($folder_contents as $file) {
			$pathinfo = pathinfo($file);
			if(!empty($pathinfo['extension']) && $pathinfo['extension'] == 'php') {
				if(!in_array($file, $ignore_files)) {
					require_once($folder_path . '/' . $file);
				}
			}
		}
	});
