jQuery(document).ready(function($){
	$('.update-playlist-privacy').on('click', function(){
		const privacyDiv = $(this).closest('.playlist-privacy');

		const playlistId = $(this).attr('playlist_id');
		const direction = $(this).attr('direction');

		if(!window.confirm('Are you sure you want to update the privacy of this playlist to ' + direction + '?')) return;

		const data = {
			action: 'bbs_update_playlist_privacy',
			playlist_id: playlistId,
			direction: direction,
		};
		console.log(data);

		privacyDiv.addClass('updating');

		setTimeout(function(){
			$.post('/wp-admin/admin-ajax.php', data, function(response){
				console.log(response);
				const responseJson = JSON.parse(response);
				console.log(responseJson);

				privacyDiv.removeClass('public').removeClass('private').removeClass('updating');
				const classUpdate = direction == 'private' ? 'private' : 'public';
				privacyDiv.addClass(classUpdate);
			});
		}, 500);
	});

	if($('.playlist-videos.can-sort').length) {
		$('.playlist-videos .enable-sorting').on('click', function(){
			console.log('clicked');
			const parentDiv = $('.playlist-videos');
			parentDiv.toggleClass('is-sorting');
			parentDiv.find('.sorting-update').removeClass('updated').removeClass('updated').html('');

		});

		let isSavingPlaylistSorting = false;
		$('.playlist-videos.can-sort').each(function(){
			const el = $(this);
			const playlistId = $(this).attr('playlist_id');

			const sortableId = $(this).attr('id');
			Sortable.create(document.getElementById(sortableId), {
				handle: '.fas.fa-bars',
				animation: 200,
				onUpdate: function() {
					console.log('changed');
					let videoIds = [];
					let i = 1;
					$('#' + sortableId).find('.video-link').each(function(){
						//Add video ids to array
						const videoId = $(this).attr('video_id');
						videoIds.push({video: videoId});

						//Update order numbers
						$(this).find('.video-index').html(i);
						i++;
					});

					console.log('videoIds', videoIds);

					el.find('.sorting-update').removeClass('updated').html('<span class="fas fa-cog fa-spin"></span> Updating');

					const data = {
						action: 'bbs_update_playlist_video_order',
						playlist_id: playlistId,
						video_ids: videoIds,
					};
					console.log(data);

					isSavingPlaylistSorting = true;
					
					$.post('/wp-admin/admin-ajax.php', data, function(response){
						console.log(response);
						const responseJson = JSON.parse(response);
						console.log(responseJson);
								
						isSavingPlaylistSorting = false;

						el.find('.sorting-update').addClass('updated').html('<span class="fas fa-check"></span> Updated');
					});
				}
			});
		});
	}
});