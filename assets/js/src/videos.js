jQuery(document).ready(function($){
	$('input.datepicker-frontend').on('focus', function(e){
		let el = $(this);
		if (!el.hasClass('hasDatepicker')) {
			el.datepicker({
				showOtherMonths: true,
				dateFormat: 'm/d/yy',
				altFormat: 'yymmdd',
				changeMonth: true,
				changeYear: true,
				yearRange: 'c-100:c+5',
				beforeShow: function(input, inst) {
					inst.dpDiv.addClass('sc-field-editor-datepicker');
				},
				onSelect: function(value, datepicker) {
					let altFormat = datepicker.selectedYear.toString() + zeroPad(datepicker.selectedMonth + 1) + zeroPad(datepicker.selectedDay);
					let hiddenField = $(this).closest('.input-wrapper').find('.datepicker-value');
					console.log(altFormat);
					hiddenField.val(altFormat);
					el.change();
				}
			});
		}

		el.datepicker('show');
	});

	$('input.datepicker-frontend').on('change', function(){
		let el = $(this);
		
		let hiddenValue = '';
		if($(this).val()) {
			const [month, day, year] = $(this).val().split('/');
			hiddenValue = `${year}${month.padStart(2, '0')}${day.padStart(2, '0')}`;
		}

		$(this).closest('.input-wrapper').find('.datepicker-value').val(hiddenValue).change();
		setTimeout(function(){
			el.datepicker('destroy');
		}, 200);
	});

	function zeroPad(num) {
		var zero = 2 - num.toString().length + 1;
		return Array(+(zero > 0 && zero)).join("0") + num;		
	}

	$('.video-post .add-to-playlist[video_id]').on('click', function(){
		const modal = $('#add-video-to-playlist-modal');

		const videoId = $(this).attr('video_id');
		const videoTitle = $(this).attr('video_title');
		const videoContestant = $(this).attr('video_contestant');
		const video_date = $(this).attr('video_date');
		const judgeId = $(this).attr('judge_id');

		console.log('videoId', videoId);

		modal.find('.modal-video-title').html(videoTitle + ' - ' + videoContestant + ' (' + video_date + ')');
		modal.find('.scfe-modal-body').html('<div class="loading-playlists"><span class="fas fa-cog fa-spin"></span> Loading Playlists...</div><div id="modal-playlists-wrapper" class="processing"></div>');

		const data = {
			action: 'bbs_load_personal_playlists',
			judge_id: judgeId,
		};
		console.log(data);

		$.post('/wp-admin/admin-ajax.php', data, function(response){
			console.log(response);
			const responseJson = JSON.parse(response);
			console.log(responseJson);

			modal.find('.scfe-modal-body #modal-playlists-wrapper').html(responseJson.html).attr('video_id', videoId);
			const playlistsDiv = modal.find('.scfe-modal-body .modal-playlists');
			markVideosAddedToPlaylist(playlistsDiv, videoId);
			modal.find('.scfe-modal-body #modal-playlists-wrapper').removeClass('processing');
			modal.find('.scfe-modal-body .loading-playlists').remove();
		});
	});

	function markVideosAddedToPlaylist(el, videoId) {
		el.find('.modal-playlist').each(function(){
			const videos = $(this).attr('videos');
			const videoArrayStr = atob(videos);
			if(videoArrayStr.includes('{"video":' + videoId + '}')) {
				$(this).addClass('added');
			} else {
				$(this).removeClass('added');
			}
			$(this).removeClass('processing');
		});
	}

	$('#add-video-to-playlist-modal').on('click', '.modal-playlist .fas.fa-plus', function(){
		updatePlaylistVideos($(this), 'add');
	});

	$('#add-video-to-playlist-modal').on('click', '.modal-playlist .fas.fa-minus', function(){
		updatePlaylistVideos($(this), 'remove');
	});

	$('.playlist-display .video-post').on('click', '.fas.fa-minus', function(){
		const parentDiv = $(this).closest('.video-post');

		const videoId = $(this).attr('video_id');
		const playlistId = $(this).attr('playlist_id');
		
		const data = {
			action: 'bbs_update_playlist_videos',
			playlist_id: playlistId,
			video_id: videoId,
			direction: 'remove'
		};
		console.log(data);

		parentDiv.css('opacity', '.5');

		$.post('/wp-admin/admin-ajax.php', data, function(response){
			console.log(response);
			const responseJson = JSON.parse(response);
			console.log(responseJson);

			if(responseJson.playlist_videos) parentDiv.remove();
			window.location.reload();
		});
	});

	function updatePlaylistVideos(el, direction) {
		const parentDiv = el.closest('.modal-playlist');

		const videoId = $('#modal-playlists-wrapper').attr('video_id');
		const playlistId = parentDiv.attr('playlist_id');
		
		const data = {
			action: 'bbs_update_playlist_videos',
			playlist_id: playlistId,
			video_id: videoId,
			direction: direction
		};
		console.log(data);

		parentDiv.addClass('processing');

		$.post('/wp-admin/admin-ajax.php', data, function(response){
			console.log(response);
			const responseJson = JSON.parse(response);
			console.log(responseJson);

			const playlistVideos = btoa(JSON.stringify(responseJson.playlist_videos))
			parentDiv.attr('videos', playlistVideos);
			markVideosAddedToPlaylist(parentDiv.closest('.modal-playlists'), videoId);
			parentDiv.find('.video-count').html('<span class="fas fa-video"></span> ' + responseJson.playlist_videos.length);
		});
	}

	$('#add-video-to-playlist-modal').on('click', '.create-playlist', function(){
		const parentDiv = $(this).closest('.scfe-modal-body');
		parentDiv.addClass('creating-playlist');
	});

	$('#add-video-to-playlist-modal, #create-playlist-modal, #copy-playlist-modal').on('click', '.create-new-playlist-submit', function(){
		const modalWrapper = $(this).closest('.scfe-modal-wrapper');

		const modalBodyDiv = $(this).closest('.scfe-modal-body');

		const formDiv = $(this).closest('.playlist-create');

		const videoId = $('#modal-playlists-wrapper').attr('video_id');

		const judgeId = $(this).attr('judge_id');
		const title = formDiv.find('input[name="post_title"]').val();
		const public = formDiv.find('input[name="public"]').prop('checked');
		const playlistToCopy = $(this).attr('playlist_to_copy');

		if(!title) return window.alert('Title is required');

		modalBodyDiv.html('<div class="loading-playlists"><span class="fas fa-cog fa-spin"></span> Creating New Playlist...</div><div id="modal-playlists-wrapper" class="processing"></div>');

		const data = {
			action: 'bbs_create_playlist',
			judge_id: judgeId,
			title: title,
			public: public ? 'on' : '',
			playlist_to_copy: playlistToCopy,
		};

		console.log(data);

		$.post('/wp-admin/admin-ajax.php', data, function(response){
			console.log(response);
			const responseJson = JSON.parse(response);
			console.log(responseJson);

			afterCreatePlaylist(modalWrapper, modalBodyDiv, responseJson, videoId, judgeId);
		});

	});

	function afterCreatePlaylist(modalWrapper, modalBodyDiv, responseJson, videoId, judgeId) {
		if(modalWrapper.attr('id') == 'add-video-to-playlist-modal') {
			const secondaryData = {
				action: 'bbs_load_personal_playlists',
				judge_id: judgeId,
			};

			$.post('/wp-admin/admin-ajax.php', secondaryData, function(secondaryResponse){
				console.log(secondaryResponse);
				const secondaryResponseJson = JSON.parse(secondaryResponse);
				console.log(secondaryResponseJson);

				modalBodyDiv.find('#modal-playlists-wrapper').html(secondaryResponseJson.html).attr('video_id', videoId);
				const playlistsDiv = modalBodyDiv.find('.modal-playlists');
				markVideosAddedToPlaylist(playlistsDiv, videoId);
				modalBodyDiv.find('#modal-playlists-wrapper').removeClass('processing');
				modalBodyDiv.find('.loading-playlists').remove();
				modalBodyDiv.removeClass('creating-playlist');
			});
		} else if(modalWrapper.attr('id') == 'create-playlist-modal') {
			modalBodyDiv.find('.loading-playlists').html('Playlist created!  Refreshing...');
			window.location.reload();
		} else if(modalWrapper.attr('id') == 'copy-playlist-modal') {
			modalBodyDiv.find('.loading-playlists').html('Playlist created!  Redirecting...');
			window.location.href = responseJson.playlist_permalink;
		}
	}

	$('#add-video-to-playlist-modal').on('click', '.create-new-playlist-cancel', function(){
		const parentDiv = $(this).closest('.scfe-modal-body');
		parentDiv.removeClass('creating-playlist');
	});

	$('.video-post .expand-button').on('click', function(){
		const parentDiv = $(this).closest('.video-post');

		const wasOpen = parentDiv.hasClass('meta-expanded');
		$('.video-post').removeClass('meta-expanded');

		if(!wasOpen) parentDiv.addClass('meta-expanded');
	});

	$('#show-reference-scores').on('change', function(){
		const checked = $(this).prop('checked');
		const wrapperDiv = $('#video-search-wrapper');

		if(checked) {
			wrapperDiv.addClass('showing-scores');
		} else {
			wrapperDiv.removeClass('showing-scores');
		}
		console.log('checked', checked);
	});

});